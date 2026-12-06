use serde::{Deserialize, Serialize};
use sqlx::FromRow;

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum PlaybackType {
    Direct,
    Hls,
    Dash,
    Embed,
    External,
    Unsupported,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PlaybackInfo {
    #[serde(rename = "type")]
    pub playback_type: PlaybackType,
    pub stream_url: String,
    pub original_url: String,
    pub provider: String,
    pub is_embeddable: bool,
    pub requires_external_open: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub notes: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct VideoRecord {
    pub id: i64,
    pub post_id: String,
    pub title: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub raw_title: Option<String>,
    pub thumbnail_url: String,
    pub video_url: String,
    pub provider: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub link_name: Option<String>,
    pub username: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub source_page: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub page_number: Option<i64>,
    pub created_at: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub favorited_at: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub playback: Option<PlaybackInfo>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PaginationMeta {
    pub page: i64,
    pub limit: i64,
    pub total: i64,
    pub total_pages: i64,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PaginatedVideos {
    pub data: Vec<VideoRecord>,
    pub pagination: PaginationMeta,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SourceItem {
    pub source: String,
    pub count: i64,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CategoryItem {
    pub name: String,
    pub video_count: i64,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct HealthData {
    pub status: String,
    pub database: String,
    pub total_records: i64,
    pub engine: String,
    pub journal_mode: String,
    pub fts5_enabled: bool,
    pub page_num_indexed: bool,
    pub timestamp: String,
    pub version: String,
}

#[derive(Debug, Clone, FromRow)]
pub struct VideoRow {
    pub id: i64,
    pub post_id: Option<String>,
    pub username: Option<String>,
    pub post_title: Option<String>,
    pub image_url: Option<String>,
    pub video_url: Option<String>,
    pub provider: Option<String>,
    pub link_name: Option<String>,
    pub source_page: Option<String>,
    pub created_at: Option<String>,
    #[sqlx(default)]
    pub page_num: Option<i64>,
    #[sqlx(default)]
    pub favorited_at: Option<String>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct VideoQueryParams {
    pub page: Option<String>,
    pub limit: Option<String>,
    pub search: Option<String>,
    pub category: Option<String>,
    pub source: Option<String>,
    pub sort: Option<String>,
    pub order: Option<String>,
}

#[derive(Debug, Clone)]
pub struct ValidatedVideoQuery {
    pub page: i64,
    pub limit: i64,
    pub search: String,
    pub source: String,
    pub sort: SortOrder,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum SortOrder {
    PageDesc,
    PageAsc,
    Newest,
    Oldest,
    TitleAsc,
    TitleDesc,
}

impl SortOrder {
    pub fn parse(raw: &str) -> Option<Self> {
        match raw {
            "page_desc" => Some(Self::PageDesc),
            "page_asc" => Some(Self::PageAsc),
            "newest" => Some(Self::Newest),
            "oldest" => Some(Self::Oldest),
            "title_asc" => Some(Self::TitleAsc),
            "title_desc" => Some(Self::TitleDesc),
            _ => None,
        }
    }
}

#[derive(Debug, Clone, Deserialize)]
pub struct SearchQueryParams {
    pub q: Option<String>,
    pub page: Option<String>,
    pub limit: Option<String>,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FavoriteBody {
    pub video_id: i64,
    pub notes: Option<String>,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct HistoryBody {
    pub video_id: i64,
    pub progress_seconds: Option<f64>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct FavoriteQueryParams {
    pub page: Option<String>,
    pub limit: Option<String>,
    pub search: Option<String>,
    pub sort: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct FavoriteStatus {
    pub video_id: i64,
    pub is_favorite: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub created_at: Option<String>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum WatchStatus {
    Playing,
    Paused,
    Completed,
}

impl WatchStatus {
    pub fn as_str(&self) -> &'static str {
        match self {
            Self::Playing => "playing",
            Self::Paused => "paused",
            Self::Completed => "completed",
        }
    }
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpsertWatchHistoryBody {
    pub video_id: i64,
    #[serde(default)]
    pub current_time: f64,
    #[serde(default)]
    pub duration: f64,
    pub progress: Option<f64>,
    pub status: Option<WatchStatus>,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WatchHistoryQueryParams {
    pub page: Option<String>,
    pub limit: Option<String>,
    pub include_completed: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct WatchHistoryEntry {
    pub id: i64,
    pub video_id: i64,
    pub current_time: f64,
    pub duration: f64,
    pub progress: f64,
    pub status: String,
    pub last_watched_at: String,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ContinueWatchingItem {
    pub id: i64,
    pub video_id: i64,
    pub current_time: f64,
    pub duration: f64,
    pub progress: f64,
    pub status: String,
    pub last_watched_at: String,
    pub created_at: String,
    pub updated_at: String,
    pub video: VideoRecord,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PaginatedWatchHistory {
    pub data: Vec<ContinueWatchingItem>,
    pub pagination: PaginationMeta,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreatePlaybackSessionBody {
    pub session_id: String,
    pub video_id: i64,
    #[serde(default)]
    pub current_time: f64,
    #[serde(default)]
    pub duration: f64,
    pub status: Option<WatchStatus>,
    pub is_active: Option<bool>,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdatePlaybackSessionBody {
    pub current_time: Option<f64>,
    pub duration: Option<f64>,
    pub status: Option<WatchStatus>,
    pub is_active: Option<bool>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PlaybackSessionItem {
    pub id: i64,
    pub session_id: String,
    pub video_id: i64,
    pub current_time: f64,
    pub duration: f64,
    pub status: String,
    pub is_active: bool,
    pub is_closed: bool,
    pub last_watched_at: String,
    pub created_at: String,
    pub updated_at: String,
    pub video: VideoRecord,
}
