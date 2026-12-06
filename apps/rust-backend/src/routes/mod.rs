pub mod categories;
pub mod search;
pub mod sources;
pub mod videos;

use axum::routing::{get, post};
use axum::Router;

use crate::handlers::video_handler::{
    add_favorite_by_id, clear_favorites, close_playback_session, create_playback_session,
    delete_watch_history, get_adblock_hosts, get_adblock_rules, get_adblock_ublock,
    get_favorite_status, get_favorites, get_health, get_history, get_playback_sessions,
    get_watch_history, get_watch_history_by_video, post_favorites, post_history,
    refresh_adblock_rules, remove_favorite_by_id, restore_playback_sessions,
    update_playback_session, upsert_watch_history,
};
use crate::services::VideoService;

pub fn api_router(service: VideoService) -> Router {
    Router::new()
        .route("/api/health", get(get_health))
        .route("/api/playback/adblock-rules", get(get_adblock_rules))
        .route(
            "/api/playback/adblock-rules/refresh",
            post(refresh_adblock_rules),
        )
        .route("/api/playback/adblock-rules/hosts", get(get_adblock_hosts))
        .route("/api/playback/adblock-rules/ublock", get(get_adblock_ublock))
        .route(
            "/api/playback/sessions",
            get(get_playback_sessions).post(create_playback_session),
        )
        .route(
            "/api/playback/sessions/restore",
            post(restore_playback_sessions),
        )
        .route(
            "/api/playback/sessions/{session_id}",
            axum::routing::put(update_playback_session).delete(close_playback_session),
        )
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
        .route(
            "/api/watch-history",
            get(get_watch_history).post(upsert_watch_history),
        )
        .route(
            "/api/watch-history/{video_id}",
            get(get_watch_history_by_video).delete(delete_watch_history),
        )
        .merge(videos::router())
        .merge(search::router())
        .merge(categories::router())
        .merge(sources::router())
        .with_state(service)
}
