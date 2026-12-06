use sqlx::{QueryBuilder, Row, Sqlite, SqlitePool};

use crate::database::DatabaseCapabilities;
use crate::errors::AppError;
use crate::models::{
    CategoryItem, SortOrder, SourceItem, ValidatedVideoQuery, VideoRow, WatchHistoryEntry,
    WatchStatus,
};

const FALLBACK_PAGE_NUM_SQL: &str = "CASE WHEN instr(source_page, '/page-') > 0 THEN CAST(substr(source_page, instr(source_page, '/page-') + 6) AS INTEGER) ELSE 0 END";
const FALLBACK_PAGE_NUM_ALIASED_SQL: &str = "CASE WHEN instr(v.source_page, '/page-') > 0 THEN CAST(substr(v.source_page, instr(v.source_page, '/page-') + 6) AS INTEGER) ELSE 0 END";

#[derive(Clone)]
pub struct VideoRepository {
    pool: SqlitePool,
    caps: DatabaseCapabilities,
}

impl VideoRepository {
    pub fn new(pool: SqlitePool, caps: DatabaseCapabilities) -> Self {
        Self { pool, caps }
    }

    pub fn capabilities(&self) -> &DatabaseCapabilities {
        &self.caps
    }

    pub fn pool(&self) -> &SqlitePool {
        &self.pool
    }

    fn order_column(&self, aliased: bool) -> &'static str {
        if self.caps.has_page_num_column {
            if aliased {
                "v.page_num"
            } else {
                "page_num"
            }
        } else if aliased {
            FALLBACK_PAGE_NUM_ALIASED_SQL
        } else {
            FALLBACK_PAGE_NUM_SQL
        }
    }

    fn order_sql(&self, sort: SortOrder, aliased: bool) -> String {
        let prefix = if aliased { "v." } else { "" };
        let page_col = self.order_column(aliased);
        match sort {
            SortOrder::PageDesc => format!("ORDER BY {page_col} DESC, {prefix}id DESC"),
            SortOrder::PageAsc => format!("ORDER BY {page_col} ASC, {prefix}id DESC"),
            SortOrder::Newest => format!("ORDER BY {prefix}id DESC"),
            SortOrder::Oldest => format!("ORDER BY {prefix}id ASC"),
            SortOrder::TitleAsc => format!("ORDER BY {prefix}post_title ASC"),
            SortOrder::TitleDesc => format!("ORDER BY {prefix}post_title DESC"),
        }
    }

    fn select_columns(&self, aliased: bool) -> &'static str {
        let p = if aliased { "v." } else { "" };
        if self.caps.has_page_num_column {
            if aliased {
                "v.id, v.post_id, v.username, v.post_title, v.image_url, v.video_url, v.provider, v.link_name, v.source_page, v.created_at, v.page_num"
            } else {
                "id, post_id, username, post_title, image_url, video_url, provider, link_name, source_page, created_at, page_num"
            }
        } else {
            let _ = p;
            if aliased {
                "v.id, v.post_id, v.username, v.post_title, v.image_url, v.video_url, v.provider, v.link_name, v.source_page, v.created_at, NULL as page_num"
            } else {
                "id, post_id, username, post_title, image_url, video_url, provider, link_name, source_page, created_at, NULL as page_num"
            }
        }
    }

    pub async fn count_all(&self) -> Result<i64, AppError> {
        let count = sqlx::query_scalar::<_, i64>("SELECT count(*) FROM videos")
            .fetch_one(&self.pool)
            .await?;
        Ok(count)
    }

    pub async fn find_videos(&self, q: &ValidatedVideoQuery) -> Result<(Vec<VideoRow>, i64), AppError> {
        let offset = (q.page - 1) * q.limit;
        let trimmed_search = q.search.trim();
        let trimmed_source = q.source.trim();

        if self.caps.has_fts5_table && trimmed_search.chars().count() >= 3 {
            let fts_term = format!("\"{}\"", trimmed_search.replace('"', "\"\""));
            match self
                .find_videos_fts(&fts_term, trimmed_source, q.sort, q.limit, offset)
                .await
            {
                Ok(res) => return Ok(res),
                Err(err) => {
                    tracing::warn!(error = %err, "FTS5 search failed, falling back to LIKE");
                }
            }
        }

        self.find_videos_like(trimmed_search, trimmed_source, q.sort, q.limit, offset)
            .await
    }

    async fn find_videos_fts(
        &self,
        fts_term: &str,
        source: &str,
        sort: SortOrder,
        limit: i64,
        offset: i64,
    ) -> Result<(Vec<VideoRow>, i64), sqlx::Error> {
        let mut count_qb: QueryBuilder<Sqlite> = QueryBuilder::new(
            "SELECT count(*) FROM videos v JOIN videos_fts f ON f.rowid = v.id WHERE videos_fts MATCH ",
        );
        count_qb.push_bind(fts_term);
        if !source.is_empty() {
            count_qb.push(" AND v.provider = ");
            count_qb.push_bind(source);
        }
        let total = count_qb.build_query_scalar::<i64>().fetch_one(&self.pool).await?;

        let cols = self.select_columns(true);
        let order_sql = self.order_sql(sort, true);
        let mut data_qb: QueryBuilder<Sqlite> = QueryBuilder::new(format!(
            "SELECT {cols} FROM videos v JOIN videos_fts f ON f.rowid = v.id WHERE videos_fts MATCH "
        ));
        data_qb.push_bind(fts_term);
        if !source.is_empty() {
            data_qb.push(" AND v.provider = ");
            data_qb.push_bind(source);
        }
        data_qb.push(format!(" {order_sql} LIMIT "));
        data_qb.push_bind(limit);
        data_qb.push(" OFFSET ");
        data_qb.push_bind(offset);

        let rows = data_qb.build_query_as::<VideoRow>().fetch_all(&self.pool).await?;
        Ok((rows, total))
    }

    async fn find_videos_like(
        &self,
        search: &str,
        source: &str,
        sort: SortOrder,
        limit: i64,
        offset: i64,
    ) -> Result<(Vec<VideoRow>, i64), AppError> {
        let mut count_qb: QueryBuilder<Sqlite> = QueryBuilder::new("SELECT count(*) FROM videos");
        let mut has_where = false;

        if !search.is_empty() {
            let term = format!("%{search}%");
            count_qb.push(" WHERE (post_title LIKE ");
            count_qb.push_bind(term.clone());
            count_qb.push(" OR username LIKE ");
            count_qb.push_bind(term.clone());
            count_qb.push(" OR link_name LIKE ");
            count_qb.push_bind(term);
            count_qb.push(")");
            has_where = true;
        }
        if !source.is_empty() {
            count_qb.push(if has_where { " AND " } else { " WHERE " });
            count_qb.push("provider = ");
            count_qb.push_bind(source);
        }

        let total = count_qb.build_query_scalar::<i64>().fetch_one(&self.pool).await?;

        let cols = self.select_columns(false);
        let order_sql = self.order_sql(sort, false);
        let mut data_qb: QueryBuilder<Sqlite> = QueryBuilder::new(format!("SELECT {cols} FROM videos"));
        let mut has_data_where = false;

        if !search.is_empty() {
            let term = format!("%{search}%");
            data_qb.push(" WHERE (post_title LIKE ");
            data_qb.push_bind(term.clone());
            data_qb.push(" OR username LIKE ");
            data_qb.push_bind(term.clone());
            data_qb.push(" OR link_name LIKE ");
            data_qb.push_bind(term);
            data_qb.push(")");
            has_data_where = true;
        }
        if !source.is_empty() {
            data_qb.push(if has_data_where { " AND " } else { " WHERE " });
            data_qb.push("provider = ");
            data_qb.push_bind(source);
        }
        data_qb.push(format!(" {order_sql} LIMIT "));
        data_qb.push_bind(limit);
        data_qb.push(" OFFSET ");
        data_qb.push_bind(offset);

        let rows = data_qb.build_query_as::<VideoRow>().fetch_all(&self.pool).await?;
        Ok((rows, total))
    }

    pub async fn find_by_id(&self, id: i64) -> Result<Option<VideoRow>, AppError> {
        let cols = self.select_columns(false);
        let sql = format!("SELECT {cols} FROM videos WHERE id = ?");
        let row = sqlx::query_as::<_, VideoRow>(&sql)
            .bind(id)
            .fetch_optional(&self.pool)
            .await?;
        Ok(row)
    }

    pub async fn find_related(
        &self,
        id: i64,
        username: &str,
        provider: &str,
        limit: i64,
    ) -> Result<Vec<VideoRow>, AppError> {
        let cols = self.select_columns(false);
        let sql = format!(
            "SELECT {cols} FROM videos WHERE id != ? AND (username = ? OR provider = ?) ORDER BY id DESC LIMIT ?"
        );
        let rows = sqlx::query_as::<_, VideoRow>(&sql)
            .bind(id)
            .bind(username)
            .bind(provider)
            .bind(limit)
            .fetch_all(&self.pool)
            .await?;
        Ok(rows)
    }

    pub async fn find_featured(&self, limit: i64) -> Result<Vec<VideoRow>, AppError> {
        let cols = self.select_columns(false);
        let page_col = self.order_column(false);
        let sql = format!(
            "SELECT {cols} FROM videos WHERE image_url IS NOT NULL AND post_title IS NOT NULL AND length(post_title) > 6 ORDER BY {page_col} DESC, id DESC LIMIT ?"
        );
        let rows = sqlx::query_as::<_, VideoRow>(&sql)
            .bind(limit)
            .fetch_all(&self.pool)
            .await?;
        Ok(rows)
    }

    pub async fn find_recent(&self, limit: i64) -> Result<Vec<VideoRow>, AppError> {
        let cols = self.select_columns(false);
        let page_col = self.order_column(false);
        let sql = format!("SELECT {cols} FROM videos ORDER BY {page_col} DESC, id DESC LIMIT ?");
        let rows = sqlx::query_as::<_, VideoRow>(&sql)
            .bind(limit)
            .fetch_all(&self.pool)
            .await?;
        Ok(rows)
    }

    pub async fn find_sources(&self) -> Result<Vec<SourceItem>, AppError> {
        let rows = sqlx::query(
            "SELECT provider as source, count(*) as count FROM videos WHERE provider IS NOT NULL AND provider != '' GROUP BY provider ORDER BY count DESC",
        )
        .fetch_all(&self.pool)
        .await?;

        Ok(rows
            .into_iter()
            .map(|r| SourceItem {
                source: r.try_get("source").unwrap_or_default(),
                count: r.try_get("count").unwrap_or(0),
            })
            .collect())
    }

    pub async fn find_categories(&self) -> Result<Vec<CategoryItem>, AppError> {
        let rows = sqlx::query(
            "SELECT username as name, count(*) as videoCount FROM videos WHERE username IS NOT NULL AND username != '' GROUP BY username ORDER BY videoCount DESC LIMIT 20",
        )
        .fetch_all(&self.pool)
        .await?;

        Ok(rows
            .into_iter()
            .map(|r| CategoryItem {
                name: r.try_get("name").unwrap_or_default(),
                video_count: r.try_get("videoCount").unwrap_or(0),
            })
            .collect())
    }

    pub async fn add_favorite(&self, video_id: i64) -> Result<String, AppError> {
        sqlx::query(
            "INSERT INTO favorite_videos (video_id) VALUES (?) ON CONFLICT(video_id) DO NOTHING",
        )
        .bind(video_id)
        .execute(&self.pool)
        .await?;

        let created_at = sqlx::query_scalar::<_, String>(
            "SELECT created_at FROM favorite_videos WHERE video_id = ?",
        )
        .bind(video_id)
        .fetch_one(&self.pool)
        .await?;

        Ok(created_at)
    }

    pub async fn remove_favorite(&self, video_id: i64) -> Result<(), AppError> {
        sqlx::query("DELETE FROM favorite_videos WHERE video_id = ?")
            .bind(video_id)
            .execute(&self.pool)
            .await?;
        Ok(())
    }

    pub async fn clear_favorites(&self) -> Result<(), AppError> {
        sqlx::query("DELETE FROM favorite_videos")
            .execute(&self.pool)
            .await?;
        Ok(())
    }

    pub async fn get_favorite_status(&self, video_id: i64) -> Result<Option<String>, AppError> {
        let created_at = sqlx::query_scalar::<_, String>(
            "SELECT created_at FROM favorite_videos WHERE video_id = ?",
        )
        .bind(video_id)
        .fetch_optional(&self.pool)
        .await?;
        Ok(created_at)
    }

    pub async fn find_favorites(
        &self,
        page: i64,
        limit: i64,
        search: &str,
        sort: &str,
    ) -> Result<(Vec<VideoRow>, i64), AppError> {
        let offset = (page - 1) * limit;
        let trimmed = search.trim();

        let order_sql = match sort {
            "oldest" => "ORDER BY f.created_at ASC, f.id ASC",
            "title_asc" => "ORDER BY v.post_title ASC, f.id DESC",
            "title_desc" => "ORDER BY v.post_title DESC, f.id DESC",
            _ => "ORDER BY f.created_at DESC, f.id DESC",
        };

        let mut count_qb: QueryBuilder<Sqlite> = QueryBuilder::new(
            "SELECT count(*) FROM favorite_videos f INNER JOIN videos v ON v.id = f.video_id",
        );
        if !trimmed.is_empty() {
            let term = format!("%{trimmed}%");
            count_qb.push(" WHERE (v.post_title LIKE ");
            count_qb.push_bind(term.clone());
            count_qb.push(" OR v.username LIKE ");
            count_qb.push_bind(term.clone());
            count_qb.push(" OR v.link_name LIKE ");
            count_qb.push_bind(term);
            count_qb.push(")");
        }
        let total = count_qb.build_query_scalar::<i64>().fetch_one(&self.pool).await?;

        let cols = self.select_columns(true);
        let mut data_qb: QueryBuilder<Sqlite> = QueryBuilder::new(format!(
            "SELECT {cols}, f.created_at as favorited_at FROM favorite_videos f INNER JOIN videos v ON v.id = f.video_id"
        ));
        if !trimmed.is_empty() {
            let term = format!("%{trimmed}%");
            data_qb.push(" WHERE (v.post_title LIKE ");
            data_qb.push_bind(term.clone());
            data_qb.push(" OR v.username LIKE ");
            data_qb.push_bind(term.clone());
            data_qb.push(" OR v.link_name LIKE ");
            data_qb.push_bind(term);
            data_qb.push(")");
        }
        data_qb.push(format!(" {order_sql} LIMIT "));
        data_qb.push_bind(limit);
        data_qb.push(" OFFSET ");
        data_qb.push_bind(offset);

        let rows = data_qb.build_query_as::<VideoRow>().fetch_all(&self.pool).await?;
        Ok((rows, total))
    }

    pub async fn upsert_watch_history(
        &self,
        video_id: i64,
        current_time: f64,
        duration: f64,
        progress: f64,
        status: WatchStatus,
    ) -> Result<WatchHistoryEntry, AppError> {
        sqlx::query(
            r#"
            INSERT INTO watch_history (video_id, "current_time", duration, progress, status)
            VALUES (?, ?, ?, ?, ?)
            ON CONFLICT(video_id) DO UPDATE SET
                "current_time" = CASE
                    WHEN excluded."current_time" > 0 OR excluded.status = 'completed' OR (excluded.duration > 0 AND excluded."current_time" = 0)
                    THEN excluded."current_time"
                    ELSE watch_history."current_time"
                END,
                duration = CASE
                    WHEN excluded.duration > 0 THEN excluded.duration
                    ELSE watch_history.duration
                END,
                progress = CASE
                    WHEN excluded."current_time" > 0 OR excluded.status = 'completed' OR (excluded.duration > 0 AND excluded."current_time" = 0)
                    THEN excluded.progress
                    ELSE watch_history.progress
                END,
                status = excluded.status,
                last_watched_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
                updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
            "#,
        )
        .bind(video_id)
        .bind(current_time)
        .bind(duration)
        .bind(progress)
        .bind(status.as_str())
        .execute(&self.pool)
        .await?;

        self.find_watch_history_by_video(video_id)
            .await?
            .ok_or_else(|| AppError::Internal("Failed to fetch upserted watch history".to_string()))
    }

    pub async fn find_watch_history_by_video(
        &self,
        video_id: i64,
    ) -> Result<Option<WatchHistoryEntry>, AppError> {
        let row = sqlx::query(
            "SELECT id, video_id, \"current_time\" as current_time, duration, progress, status, last_watched_at, created_at, updated_at FROM watch_history WHERE video_id = ?",
        )
        .bind(video_id)
        .fetch_optional(&self.pool)
        .await?;

        Ok(row.map(|r| WatchHistoryEntry {
            id: r.try_get("id").unwrap_or(0),
            video_id: r.try_get("video_id").unwrap_or(video_id),
            current_time: r.try_get("current_time").unwrap_or(0.0),
            duration: r.try_get("duration").unwrap_or(0.0),
            progress: r.try_get("progress").unwrap_or(0.0),
            status: r.try_get("status").unwrap_or_else(|_| "paused".to_string()),
            last_watched_at: r.try_get("last_watched_at").unwrap_or_default(),
            created_at: r.try_get("created_at").unwrap_or_default(),
            updated_at: r.try_get("updated_at").unwrap_or_default(),
        }))
    }

    pub async fn find_watch_history_list(
        &self,
        page: i64,
        limit: i64,
        include_completed: bool,
    ) -> Result<(Vec<(WatchHistoryEntry, VideoRow)>, i64), AppError> {
        let offset = (page - 1) * limit;
        let filter_sql = if include_completed {
            ""
        } else {
            " WHERE w.status != 'completed'"
        };

        let count_sql = format!(
            "SELECT count(*) FROM watch_history w INNER JOIN videos v ON v.id = w.video_id{filter_sql}"
        );
        let total = sqlx::query_scalar::<_, i64>(&count_sql)
            .fetch_one(&self.pool)
            .await?;

        let cols = self.select_columns(true);
        let data_sql = format!(
            r#"
            SELECT
                w.id as wh_id, w.video_id as wh_video_id, w."current_time" as wh_current_time,
                w.duration as wh_duration, w.progress as wh_progress, w.status as wh_status,
                w.last_watched_at as wh_last_watched_at, w.created_at as wh_created_at,
                w.updated_at as wh_updated_at,
                {cols}
            FROM watch_history w
            INNER JOIN videos v ON v.id = w.video_id
            {filter_sql}
            ORDER BY w.last_watched_at DESC, w.id DESC
            LIMIT ? OFFSET ?
            "#
        );

        let rows = sqlx::query(&data_sql)
            .bind(limit)
            .bind(offset)
            .fetch_all(&self.pool)
            .await?;

        let items = rows
            .into_iter()
            .map(|r| {
                let entry = WatchHistoryEntry {
                    id: r.try_get("wh_id").unwrap_or(0),
                    video_id: r.try_get("wh_video_id").unwrap_or(0),
                    current_time: r.try_get("wh_current_time").unwrap_or(0.0),
                    duration: r.try_get("wh_duration").unwrap_or(0.0),
                    progress: r.try_get("wh_progress").unwrap_or(0.0),
                    status: r.try_get("wh_status").unwrap_or_else(|_| "paused".to_string()),
                    last_watched_at: r.try_get("wh_last_watched_at").unwrap_or_default(),
                    created_at: r.try_get("wh_created_at").unwrap_or_default(),
                    updated_at: r.try_get("wh_updated_at").unwrap_or_default(),
                };
                let video = VideoRow {
                    id: r.try_get("id").unwrap_or(0),
                    post_id: r.try_get("post_id").ok(),
                    username: r.try_get("username").ok(),
                    post_title: r.try_get("post_title").ok(),
                    image_url: r.try_get("image_url").ok(),
                    video_url: r.try_get("video_url").ok(),
                    provider: r.try_get("provider").ok(),
                    link_name: r.try_get("link_name").ok(),
                    source_page: r.try_get("source_page").ok(),
                    created_at: r.try_get("created_at").ok(),
                    page_num: r.try_get("page_num").ok().flatten(),
                    favorited_at: None,
                };
                (entry, video)
            })
            .collect();

        Ok((items, total))
    }

    pub async fn delete_watch_history(&self, video_id: i64) -> Result<(), AppError> {
        sqlx::query("DELETE FROM watch_history WHERE video_id = ?")
            .bind(video_id)
            .execute(&self.pool)
            .await?;
        Ok(())
    }

    pub async fn find_open_playback_sessions(
        &self,
    ) -> Result<Vec<(i64, String, i64, f64, f64, String, bool, bool, String, String, String, VideoRow)>, AppError> {
        let cols = self.select_columns(true);
        let sql = format!(
            r#"
            SELECT
                s.id as ps_id, s.session_id as ps_session_id, s.video_id as ps_video_id,
                s."current_time" as ps_current_time, s.duration as ps_duration,
                s.status as ps_status, s.is_active as ps_is_active, s.is_closed as ps_is_closed,
                s.last_watched_at as ps_last_watched_at, s.created_at as ps_created_at,
                s.updated_at as ps_updated_at,
                {cols}
            FROM playback_sessions s
            INNER JOIN videos v ON v.id = s.video_id
            WHERE s.is_closed = 0
            ORDER BY s.id ASC
            "#
        );

        let rows = sqlx::query(&sql).fetch_all(&self.pool).await?;
        Ok(rows
            .into_iter()
            .map(|r| {
                let video = VideoRow {
                    id: r.try_get("id").unwrap_or(0),
                    post_id: r.try_get("post_id").ok(),
                    username: r.try_get("username").ok(),
                    post_title: r.try_get("post_title").ok(),
                    image_url: r.try_get("image_url").ok(),
                    video_url: r.try_get("video_url").ok(),
                    provider: r.try_get("provider").ok(),
                    link_name: r.try_get("link_name").ok(),
                    source_page: r.try_get("source_page").ok(),
                    created_at: r.try_get("created_at").ok(),
                    page_num: r.try_get("page_num").ok().flatten(),
                    favorited_at: None,
                };
                (
                    r.try_get("ps_id").unwrap_or(0),
                    r.try_get("ps_session_id").unwrap_or_default(),
                    r.try_get("ps_video_id").unwrap_or(0),
                    r.try_get("ps_current_time").unwrap_or(0.0),
                    r.try_get("ps_duration").unwrap_or(0.0),
                    r.try_get("ps_status").unwrap_or_else(|_| "paused".to_string()),
                    r.try_get::<i64, _>("ps_is_active").unwrap_or(0) == 1,
                    r.try_get::<i64, _>("ps_is_closed").unwrap_or(0) == 1,
                    r.try_get("ps_last_watched_at").unwrap_or_default(),
                    r.try_get("ps_created_at").unwrap_or_default(),
                    r.try_get("ps_updated_at").unwrap_or_default(),
                    video,
                )
            })
            .collect())
    }

    pub async fn upsert_playback_session(
        &self,
        session_id: &str,
        video_id: i64,
        current_time: f64,
        duration: f64,
        status: WatchStatus,
        is_active: bool,
    ) -> Result<(), AppError> {
        if is_active {
            sqlx::query("UPDATE playback_sessions SET is_active = 0 WHERE is_closed = 0 AND session_id != ?")
                .bind(session_id)
                .execute(&self.pool)
                .await?;
        }

        sqlx::query(
            r#"
            INSERT INTO playback_sessions (session_id, video_id, "current_time", duration, status, is_active, is_closed)
            VALUES (?, ?, ?, ?, ?, ?, 0)
            ON CONFLICT(session_id) DO UPDATE SET
                "current_time" = CASE
                    WHEN excluded."current_time" > 0 OR excluded.status = 'completed' OR (excluded.duration > 0 AND excluded."current_time" = 0)
                    THEN excluded."current_time"
                    ELSE playback_sessions."current_time"
                END,
                duration = CASE
                    WHEN excluded.duration > 0 THEN excluded.duration
                    ELSE playback_sessions.duration
                END,
                status = excluded.status,
                is_active = excluded.is_active,
                is_closed = 0,
                last_watched_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
                updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
            "#,
        )
        .bind(session_id)
        .bind(video_id)
        .bind(current_time)
        .bind(duration)
        .bind(status.as_str())
        .bind(if is_active { 1 } else { 0 })
        .execute(&self.pool)
        .await?;

        Ok(())
    }

    pub async fn update_playback_session(
        &self,
        session_id: &str,
        current_time: Option<f64>,
        duration: Option<f64>,
        status: Option<WatchStatus>,
        is_active: Option<bool>,
    ) -> Result<bool, AppError> {
        if is_active == Some(true) {
            sqlx::query("UPDATE playback_sessions SET is_active = 0 WHERE is_closed = 0 AND session_id != ?")
                .bind(session_id)
                .execute(&self.pool)
                .await?;
        }

        let res = sqlx::query(
            r#"
            UPDATE playback_sessions
            SET
                "current_time" = COALESCE(?, "current_time"),
                duration = COALESCE(?, duration),
                status = COALESCE(?, status),
                is_active = COALESCE(?, is_active),
                last_watched_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
                updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
            WHERE session_id = ?
            "#,
        )
        .bind(current_time)
        .bind(duration)
        .bind(status.map(|s| s.as_str()))
        .bind(is_active.map(|b| if b { 1i64 } else { 0i64 }))
        .bind(session_id)
        .execute(&self.pool)
        .await?;

        Ok(res.rows_affected() > 0)
    }

    pub async fn close_playback_session(&self, session_id: &str) -> Result<(), AppError> {
        sqlx::query(
            r#"
            UPDATE playback_sessions
            SET is_closed = 1, is_active = 0, status = 'paused', updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
            WHERE session_id = ?
            "#,
        )
        .bind(session_id)
        .execute(&self.pool)
        .await?;
        Ok(())
    }

    pub async fn pause_all_open_sessions(&self) -> Result<(), AppError> {
        sqlx::query(
            "UPDATE playback_sessions SET status = 'paused' WHERE is_closed = 0 AND status = 'playing'",
        )
        .execute(&self.pool)
        .await?;
        Ok(())
    }
}
