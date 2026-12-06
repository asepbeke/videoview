use std::sync::Arc;
use std::time::{Duration, Instant};

use chrono::Utc;
use tokio::sync::RwLock;

use crate::cache::TtlCache;
use crate::database::get_data_version;
use crate::errors::AppError;
use crate::models::{
    CategoryItem, ContinueWatchingItem, CreatePlaybackSessionBody, FavoriteStatus, HealthData,
    PaginatedVideos, PaginatedWatchHistory, PaginationMeta, PlaybackSessionItem, SourceItem,
    UpdatePlaybackSessionBody, UpsertWatchHistoryBody, ValidatedVideoQuery, VideoRecord,
    WatchHistoryEntry, WatchStatus,
};
use crate::repositories::VideoRepository;
use crate::utils::sanitize_row;

const STATIC_TTL: Duration = Duration::from_secs(60);
const DETAIL_TTL: Duration = Duration::from_secs(30);

#[derive(Clone)]
pub struct VideoService {
    repo: VideoRepository,
    video_cache: TtlCache<Option<VideoRecord>>,
    list_cache: TtlCache<Vec<VideoRecord>>,
    sources_cache: TtlCache<Vec<SourceItem>>,
    categories_cache: TtlCache<Vec<CategoryItem>>,
    version_state: Arc<RwLock<(Instant, i64)>>,
}

impl VideoService {
    pub fn new(repo: VideoRepository) -> Self {
        Self {
            repo,
            video_cache: TtlCache::new(500),
            list_cache: TtlCache::new(50),
            sources_cache: TtlCache::new(4),
            categories_cache: TtlCache::new(4),
            version_state: Arc::new(RwLock::new((Instant::now() - Duration::from_secs(10), 1))),
        }
    }

    async fn current_data_version(&self) -> i64 {
        {
            let guard = self.version_state.read().await;
            if guard.0.elapsed() < Duration::from_secs(2) {
                return guard.1;
            }
        }
        let dv = get_data_version(self.repo.pool()).await;
        let mut guard = self.version_state.write().await;
        *guard = (Instant::now(), dv);
        dv
    }

    pub async fn get_health(&self) -> Result<HealthData, AppError> {
        let total = self.repo.count_all().await?;
        let caps = self.repo.capabilities();
        Ok(HealthData {
            status: "healthy".to_string(),
            database: "connected".to_string(),
            total_records: total,
            engine: "SQLite 3 (SQLx Rust)".to_string(),
            journal_mode: caps.journal_mode.clone(),
            fts5_enabled: caps.has_fts5_table,
            page_num_indexed: caps.has_page_num_column,
            timestamp: Utc::now().to_rfc3339(),
            version: "2.0.0".to_string(),
        })
    }

    pub async fn get_videos(&self, q: &ValidatedVideoQuery) -> Result<PaginatedVideos, AppError> {
        let (rows, total) = self.repo.find_videos(q).await?;
        let data = rows.into_iter().map(sanitize_row).collect();
        let total_pages = if total == 0 {
            0
        } else {
            (total + q.limit - 1) / q.limit
        };
        Ok(PaginatedVideos {
            data,
            pagination: PaginationMeta {
                page: q.page,
                limit: q.limit,
                total,
                total_pages,
            },
        })
    }

    pub async fn get_video_by_id(&self, id: i64) -> Result<Option<VideoRecord>, AppError> {
        let dv = self.current_data_version().await;
        let key = format!("video:{id}");
        if let Some(cached) = self.video_cache.get(&key, dv).await {
            return Ok(cached);
        }

        let row = self.repo.find_by_id(id).await?;
        let record = row.map(sanitize_row);
        self.video_cache.set(key, record.clone(), DETAIL_TTL, dv).await;
        Ok(record)
    }

    pub async fn get_related_videos(
        &self,
        id: i64,
        limit: i64,
        preloaded: Option<&VideoRecord>,
    ) -> Result<Vec<VideoRecord>, AppError> {
        let target_owned;
        let target = match preloaded {
            Some(v) => v,
            None => {
                target_owned = self.get_video_by_id(id).await?;
                match target_owned.as_ref() {
                    Some(v) => v,
                    None => return Ok(Vec::new()),
                }
            }
        };

        let dv = self.current_data_version().await;
        let key = format!("related:{id}:{limit}");
        if let Some(cached) = self.list_cache.get(&key, dv).await {
            return Ok(cached);
        }

        let rows = self
            .repo
            .find_related(id, &target.username, &target.provider, limit)
            .await?;
        let records: Vec<VideoRecord> = rows.into_iter().map(sanitize_row).collect();
        self.list_cache.set(key, records.clone(), DETAIL_TTL, dv).await;
        Ok(records)
    }

    pub async fn get_featured(&self, limit: i64) -> Result<Vec<VideoRecord>, AppError> {
        let dv = self.current_data_version().await;
        let key = format!("featured:{limit}");
        if let Some(cached) = self.list_cache.get(&key, dv).await {
            return Ok(cached);
        }

        let rows = self.repo.find_featured(limit).await?;
        let records: Vec<VideoRecord> = rows.into_iter().map(sanitize_row).collect();
        self.list_cache.set(key, records.clone(), STATIC_TTL, dv).await;
        Ok(records)
    }

    pub async fn get_recent(&self, limit: i64) -> Result<Vec<VideoRecord>, AppError> {
        let dv = self.current_data_version().await;
        let key = format!("recent:{limit}");
        if let Some(cached) = self.list_cache.get(&key, dv).await {
            return Ok(cached);
        }

        let rows = self.repo.find_recent(limit).await?;
        let records: Vec<VideoRecord> = rows.into_iter().map(sanitize_row).collect();
        self.list_cache.set(key, records.clone(), STATIC_TTL, dv).await;
        Ok(records)
    }

    pub async fn get_sources(&self) -> Result<Vec<SourceItem>, AppError> {
        let dv = self.current_data_version().await;
        if let Some(cached) = self.sources_cache.get("sources", dv).await {
            return Ok(cached);
        }

        let sources = self.repo.find_sources().await?;
        self.sources_cache
            .set("sources".to_string(), sources.clone(), STATIC_TTL, dv)
            .await;
        Ok(sources)
    }

    pub async fn get_categories(&self) -> Result<Vec<CategoryItem>, AppError> {
        let dv = self.current_data_version().await;
        if let Some(cached) = self.categories_cache.get("categories", dv).await {
            return Ok(cached);
        }

        let categories = self.repo.find_categories().await?;
        self.categories_cache
            .set("categories".to_string(), categories.clone(), STATIC_TTL, dv)
            .await;
        Ok(categories)
    }

    pub async fn get_favorites(
        &self,
        page: i64,
        limit: i64,
        search: &str,
        sort: &str,
    ) -> Result<PaginatedVideos, AppError> {
        let (rows, total) = self.repo.find_favorites(page, limit, search, sort).await?;
        let data = rows.into_iter().map(sanitize_row).collect();
        let total_pages = if total == 0 {
            0
        } else {
            (total + limit - 1) / limit
        };
        Ok(PaginatedVideos {
            data,
            pagination: PaginationMeta {
                page,
                limit,
                total,
                total_pages,
            },
        })
    }

    pub async fn get_favorite_status(&self, video_id: i64) -> Result<FavoriteStatus, AppError> {
        let created_at = self.repo.get_favorite_status(video_id).await?;
        Ok(FavoriteStatus {
            video_id,
            is_favorite: created_at.is_some(),
            created_at,
        })
    }

    pub async fn add_favorite(&self, video_id: i64) -> Result<(VideoRecord, String), AppError> {
        let video = self
            .get_video_by_id(video_id)
            .await?
            .ok_or_else(|| AppError::NotFound("Video not found".to_string()))?;
        let created_at = self.repo.add_favorite(video_id).await?;
        let mut video_with_fav = video;
        video_with_fav.favorited_at = Some(created_at.clone());
        Ok((video_with_fav, created_at))
    }

    pub async fn remove_favorite(&self, video_id: i64) -> Result<(), AppError> {
        self.repo.remove_favorite(video_id).await
    }

    pub async fn clear_favorites(&self) -> Result<(), AppError> {
        self.repo.clear_favorites().await
    }

    pub async fn upsert_watch_history(
        &self,
        body: &UpsertWatchHistoryBody,
    ) -> Result<WatchHistoryEntry, AppError> {
        if self.get_video_by_id(body.video_id).await?.is_none() {
            return Err(AppError::NotFound("Video not found".to_string()));
        }

        let duration = if body.duration.is_finite() && body.duration > 0.0 {
            body.duration
        } else {
            0.0
        };
        let mut current_time = if body.current_time.is_finite() && body.current_time >= 0.0 {
            body.current_time
        } else {
            0.0
        };
        if duration > 0.0 && current_time > duration {
            current_time = duration;
        }

        let raw_progress = body.progress.unwrap_or_else(|| {
            if duration > 0.0 {
                (current_time / duration) * 100.0
            } else {
                0.0
            }
        });
        let progress = if raw_progress.is_finite() {
            raw_progress.clamp(0.0, 100.0)
        } else {
            0.0
        };

        let status = match body.status {
            Some(s) => s,
            None => {
                if progress >= 98.0 && duration > 0.0 {
                    WatchStatus::Completed
                } else {
                    WatchStatus::Paused
                }
            }
        };

        self.repo
            .upsert_watch_history(body.video_id, current_time, duration, progress, status)
            .await
    }

    pub async fn get_watch_history_by_video(
        &self,
        video_id: i64,
    ) -> Result<Option<WatchHistoryEntry>, AppError> {
        self.repo.find_watch_history_by_video(video_id).await
    }

    pub async fn get_watch_history_list(
        &self,
        page: i64,
        limit: i64,
        include_completed: bool,
    ) -> Result<PaginatedWatchHistory, AppError> {
        let (rows, total) = self
            .repo
            .find_watch_history_list(page, limit, include_completed)
            .await?;

        let data = rows
            .into_iter()
            .map(|(entry, video_row)| ContinueWatchingItem {
                id: entry.id,
                video_id: entry.video_id,
                current_time: entry.current_time,
                duration: entry.duration,
                progress: entry.progress,
                status: entry.status,
                last_watched_at: entry.last_watched_at,
                created_at: entry.created_at,
                updated_at: entry.updated_at,
                video: sanitize_row(video_row),
            })
            .collect();

        let total_pages = if total == 0 {
            0
        } else {
            (total + limit - 1) / limit
        };

        Ok(PaginatedWatchHistory {
            data,
            pagination: PaginationMeta {
                page,
                limit,
                total,
                total_pages,
            },
        })
    }

    pub async fn delete_watch_history(&self, video_id: i64) -> Result<(), AppError> {
        self.repo.delete_watch_history(video_id).await
    }

    pub async fn get_playback_sessions(&self) -> Result<Vec<PlaybackSessionItem>, AppError> {
        let rows = self.repo.find_open_playback_sessions().await?;
        Ok(rows
            .into_iter()
            .map(
                |(
                    id,
                    session_id,
                    video_id,
                    current_time,
                    duration,
                    status,
                    is_active,
                    is_closed,
                    last_watched_at,
                    created_at,
                    updated_at,
                    video_row,
                )| PlaybackSessionItem {
                    id,
                    session_id,
                    video_id,
                    current_time,
                    duration,
                    status,
                    is_active,
                    is_closed,
                    last_watched_at,
                    created_at,
                    updated_at,
                    video: sanitize_row(video_row),
                },
            )
            .collect())
    }

    pub async fn create_playback_session(
        &self,
        body: &CreatePlaybackSessionBody,
    ) -> Result<Vec<PlaybackSessionItem>, AppError> {
        if self.get_video_by_id(body.video_id).await?.is_none() {
            return Err(AppError::NotFound("Video not found".to_string()));
        }
        let cur = if body.current_time.is_finite() && body.current_time >= 0.0 {
            body.current_time
        } else {
            0.0
        };
        let dur = if body.duration.is_finite() && body.duration >= 0.0 {
            body.duration
        } else {
            0.0
        };
        self.repo
            .upsert_playback_session(
                &body.session_id,
                body.video_id,
                cur,
                dur,
                body.status.unwrap_or(WatchStatus::Paused),
                body.is_active.unwrap_or(true),
            )
            .await?;
        self.get_playback_sessions().await
    }

    pub async fn update_playback_session(
        &self,
        session_id: &str,
        body: &UpdatePlaybackSessionBody,
    ) -> Result<bool, AppError> {
        let cur = body
            .current_time
            .filter(|v| v.is_finite() && *v >= 0.0);
        let dur = body.duration.filter(|v| v.is_finite() && *v >= 0.0);
        self.repo
            .update_playback_session(session_id, cur, dur, body.status, body.is_active)
            .await
    }

    pub async fn close_playback_session(&self, session_id: &str) -> Result<(), AppError> {
        self.repo.close_playback_session(session_id).await
    }

    pub async fn restore_playback_sessions(&self) -> Result<Vec<PlaybackSessionItem>, AppError> {
        self.repo.pause_all_open_sessions().await?;
        self.get_playback_sessions().await
    }
}
