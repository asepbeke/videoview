use axum::routing::get;
use axum::Router;

use crate::handlers::video_handler::{
    get_featured, get_recent, get_related_videos, get_video_by_id, get_video_playback, get_videos,
};
use crate::services::VideoService;

pub fn router() -> Router<VideoService> {
    Router::new()
        .route("/api/videos", get(get_videos))
        .route("/api/videos/featured", get(get_featured))
        .route("/api/videos/recent", get(get_recent))
        .route("/api/videos/related/{id}", get(get_related_videos))
        .route("/api/videos/{id}", get(get_video_by_id))
        .route("/api/videos/{id}/playback", get(get_video_playback))
}
