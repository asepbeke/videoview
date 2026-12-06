pub mod cache;
pub mod config;
pub mod database;
pub mod errors;
pub mod handlers;
pub mod middleware;
pub mod models;
pub mod repositories;
pub mod routes;
pub mod services;
pub mod utils;

use axum::Router;

use crate::services::VideoService;

pub fn build_app(service: VideoService, request_timeout_secs: u64) -> Router {
    routes::api_router(service)
        .layer(middleware::referrer_policy_layer())
        .layer(middleware::nosniff_layer())
        .layer(middleware::compression_layer())
        .layer(middleware::cors_layer())
        .layer(middleware::timeout_layer(request_timeout_secs))
        .layer(middleware::trace_layer())
}
