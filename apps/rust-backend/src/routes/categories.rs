use axum::routing::get;
use axum::Router;

use crate::handlers::meta_handler::get_categories;
use crate::services::VideoService;

pub fn router() -> Router<VideoService> {
    Router::new().route("/api/categories", get(get_categories))
}
