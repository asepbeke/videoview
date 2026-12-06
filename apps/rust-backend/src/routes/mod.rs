pub mod categories;
pub mod search;
pub mod sources;
pub mod videos;

use axum::routing::get;
use axum::Router;

use crate::handlers::video_handler::{
    add_favorite_by_id, clear_favorites, get_favorite_status, get_favorites, get_health,
    get_history, post_favorites, post_history, remove_favorite_by_id,
};
use crate::services::VideoService;

pub fn api_router(service: VideoService) -> Router {
    Router::new()
        .route("/api/health", get(get_health))
        .route(
            "/api/favorites",
            get(get_favorites).post(post_favorites).delete(clear_favorites),
        )
        .route(
            "/api/favorites/{video_id}",
            get(get_favorite_status)
                .post(add_favorite_by_id)
                .delete(remove_favorite_by_id),
        )
        .route("/api/history", get(get_history).post(post_history))
        .merge(videos::router())
        .merge(search::router())
        .merge(categories::router())
        .merge(sources::router())
        .with_state(service)
}
