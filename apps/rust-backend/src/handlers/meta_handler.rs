use axum::extract::State;
use axum::http::{header, HeaderMap, HeaderValue};
use axum::response::IntoResponse;
use axum::Json;
use serde_json::json;

use crate::errors::AppError;
use crate::services::VideoService;

fn cache_headers() -> HeaderMap {
    let mut headers = HeaderMap::new();
    headers.insert(
        header::CACHE_CONTROL,
        HeaderValue::from_static("public, s-maxage=60, stale-while-revalidate=120"),
    );
    headers
}

pub async fn get_sources(State(svc): State<VideoService>) -> Result<impl IntoResponse, AppError> {
    let sources = svc.get_sources().await?;
    Ok((
        cache_headers(),
        Json(json!({
            "success": true,
            "data": sources
        })),
    ))
}

pub async fn get_categories(State(svc): State<VideoService>) -> Result<impl IntoResponse, AppError> {
    let categories = svc.get_categories().await?;
    Ok((
        cache_headers(),
        Json(json!({
            "success": true,
            "data": categories
        })),
    ))
}
