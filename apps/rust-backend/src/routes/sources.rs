use axum::routing::get;
use axum::Router;

use crate::handlers::meta_handler::get_sources;
use crate::services::VideoService;

pub fn router() -> Router<VideoService> {
    Router::new().route("/api/sources", get(get_sources))
}
