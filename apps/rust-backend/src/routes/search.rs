use axum::routing::get;
use axum::Router;

use crate::handlers::search_handler::search_videos;
use crate::services::VideoService;

pub fn router() -> Router<VideoService> {
    Router::new().route("/api/search", get(search_videos))
}
