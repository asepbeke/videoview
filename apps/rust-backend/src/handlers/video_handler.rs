use axum::body::Bytes;
use axum::extract::{Path, Query, State};
use axum::http::{header, HeaderMap, HeaderValue};
use axum::response::IntoResponse;
use axum::Json;
use chrono::Utc;
use serde_json::{json, Value};

use crate::errors::AppError;
use crate::models::{
    CreatePlaybackSessionBody, FavoriteBody, FavoriteQueryParams, HistoryBody, SortOrder,
    UpdatePlaybackSessionBody, UpsertWatchHistoryBody, ValidatedVideoQuery, VideoQueryParams,
    WatchHistoryQueryParams,
};
use crate::services::VideoService;

fn parse_positive_id(raw: &str, err_msg: &str) -> Result<i64, AppError> {
    let id = raw
        .parse::<i64>()
        .map_err(|_| AppError::BadRequest(err_msg.to_string()))?;
    if id <= 0 {
        return Err(AppError::BadRequest(err_msg.to_string()));
    }
    Ok(id)
}

fn cache_headers() -> HeaderMap {
    let mut headers = HeaderMap::new();
    headers.insert(
        header::CACHE_CONTROL,
        HeaderValue::from_static("public, s-maxage=60, stale-while-revalidate=120"),
    );
    headers
}

pub async fn get_health(State(svc): State<VideoService>) -> Result<Json<Value>, AppError> {
    let health = svc.get_health().await?;
    Ok(Json(json!({
        "success": true,
        "data": health
    })))
}

pub async fn get_videos(
    State(svc): State<VideoService>,
    Query(params): Query<VideoQueryParams>,
) -> Result<Json<Value>, AppError> {
    let page = match params.page.as_deref() {
        None | Some("") => 1,
        Some(v) => v.parse::<i64>().ok().filter(|&n| n >= 1).ok_or_else(|| {
            AppError::ValidationError {
                message: "Invalid query parameters".to_string(),
                details: Some(json!({ "page": ["Page must be a positive integer"] })),
            }
        })?,
    };

    let limit = match params.limit.as_deref() {
        None | Some("") => 24,
        Some(v) => v
            .parse::<i64>()
            .ok()
            .filter(|&n| (1..=100).contains(&n))
            .ok_or_else(|| AppError::ValidationError {
                message: "Invalid query parameters".to_string(),
                details: Some(json!({ "limit": ["Limit must be between 1 and 100"] })),
            })?,
    };

    let sort_raw = params.sort.as_deref().filter(|s| !s.is_empty()).unwrap_or("page_desc");
    let sort = SortOrder::parse(sort_raw).ok_or_else(|| AppError::ValidationError {
        message: "Invalid query parameters".to_string(),
        details: Some(json!({ "sort": ["Invalid sort option"] })),
    })?;

    let validated = ValidatedVideoQuery {
        page,
        limit,
        search: params.search.unwrap_or_default(),
        source: params.source.unwrap_or_default(),
        sort,
    };

    let result = svc.get_videos(&validated).await?;
    Ok(Json(json!({
        "success": true,
        "data": result.data,
        "pagination": result.pagination
    })))
}

pub async fn get_video_by_id(
    State(svc): State<VideoService>,
    Path(raw_id): Path<String>,
) -> Result<Json<Value>, AppError> {
    let id = parse_positive_id(&raw_id, "Invalid video ID parameter")?;

    let video = svc
        .get_video_by_id(id)
        .await?
        .ok_or_else(|| AppError::NotFound("Video not found".to_string()))?;

    let related = svc.get_related_videos(id, 8, Some(&video)).await?;

    Ok(Json(json!({
        "success": true,
        "data": {
            "video": video,
            "related": related
        }
    })))
}

pub async fn get_video_playback(
    State(svc): State<VideoService>,
    Path(raw_id): Path<String>,
) -> Result<Json<Value>, AppError> {
    let id = parse_positive_id(&raw_id, "Invalid ID")?;

    let video = svc
        .get_video_by_id(id)
        .await?
        .ok_or_else(|| AppError::NotFound("Video not found".to_string()))?;

    Ok(Json(json!({
        "success": true,
        "data": {
            "id": video.id,
            "title": video.title,
            "playback": video.playback
        }
    })))
}

pub async fn get_related_videos(
    State(svc): State<VideoService>,
    Path(raw_id): Path<String>,
) -> Result<Json<Value>, AppError> {
    let id = parse_positive_id(&raw_id, "Invalid ID")?;
    let related = svc.get_related_videos(id, 8, None).await?;
    Ok(Json(json!({
        "success": true,
        "data": related
    })))
}

pub async fn get_featured(State(svc): State<VideoService>) -> Result<impl IntoResponse, AppError> {
    let featured = svc.get_featured(6).await?;
    Ok((
        cache_headers(),
        Json(json!({
            "success": true,
            "data": featured
        })),
    ))
}

pub async fn get_recent(State(svc): State<VideoService>) -> Result<impl IntoResponse, AppError> {
    let recent = svc.get_recent(12).await?;
    Ok((
        cache_headers(),
        Json(json!({
            "success": true,
            "data": recent
        })),
    ))
}

pub async fn get_favorites(
    State(svc): State<VideoService>,
    Query(params): Query<FavoriteQueryParams>,
) -> Result<Json<Value>, AppError> {
    let page = params
        .page
        .as_deref()
        .and_then(|v| v.parse::<i64>().ok())
        .filter(|&n| n >= 1)
        .unwrap_or(1);
    let limit = params
        .limit
        .as_deref()
        .and_then(|v| v.parse::<i64>().ok())
        .filter(|&n| (1..=100).contains(&n))
        .unwrap_or(24);
    let search = params.search.unwrap_or_default();
    let sort = params.sort.unwrap_or_else(|| "newest".to_string());

    let result = svc.get_favorites(page, limit, &search, &sort).await?;
    Ok(Json(json!({
        "success": true,
        "data": result.data,
        "pagination": result.pagination
    })))
}

pub async fn get_favorite_status(
    State(svc): State<VideoService>,
    Path(raw_id): Path<String>,
) -> Result<Json<Value>, AppError> {
    let id = parse_positive_id(&raw_id, "Invalid video ID parameter")?;
    let status = svc.get_favorite_status(id).await?;
    Ok(Json(json!({
        "success": true,
        "data": status
    })))
}

pub async fn add_favorite_by_id(
    State(svc): State<VideoService>,
    Path(raw_id): Path<String>,
) -> Result<Json<Value>, AppError> {
    let id = parse_positive_id(&raw_id, "Invalid video ID parameter")?;
    let (video, created_at) = svc.add_favorite(id).await?;
    Ok(Json(json!({
        "success": true,
        "data": {
            "videoId": id,
            "isFavorite": true,
            "createdAt": created_at,
            "video": video
        },
        "message": "Video added to favorites"
    })))
}

pub async fn remove_favorite_by_id(
    State(svc): State<VideoService>,
    Path(raw_id): Path<String>,
) -> Result<Json<Value>, AppError> {
    let id = parse_positive_id(&raw_id, "Invalid video ID parameter")?;
    svc.remove_favorite(id).await?;
    Ok(Json(json!({
        "success": true,
        "data": {
            "videoId": id,
            "isFavorite": false
        },
        "message": "Video removed from favorites"
    })))
}

pub async fn clear_favorites(State(svc): State<VideoService>) -> Result<Json<Value>, AppError> {
    svc.clear_favorites().await?;
    Ok(Json(json!({
        "success": true,
        "message": "All favorites cleared"
    })))
}

pub async fn post_favorites(
    State(svc): State<VideoService>,
    Json(body): Json<FavoriteBody>,
) -> Result<Json<Value>, AppError> {
    if body.video_id <= 0 {
        return Err(AppError::ValidationError {
            message: "Invalid videoId".to_string(),
            details: Some(json!({ "videoId": ["Must be a positive integer"] })),
        });
    }
    if let Some(ref notes) = body.notes {
        if notes.chars().count() > 500 {
            return Err(AppError::ValidationError {
                message: "Invalid videoId".to_string(),
                details: Some(json!({ "notes": ["Max 500 characters"] })),
            });
        }
    }

    let (video, _) = svc.add_favorite(body.video_id).await?;

    Ok(Json(json!({
        "success": true,
        "data": video,
        "message": "Favorite verified"
    })))
}

pub async fn get_history() -> Json<Value> {
    Json(json!({
        "success": true,
        "data": [],
        "message": "Playback history managed client-side via LocalStorage"
    }))
}

pub async fn post_history(
    State(svc): State<VideoService>,
    Json(body): Json<HistoryBody>,
) -> Result<Json<Value>, AppError> {
    if body.video_id <= 0 {
        return Err(AppError::ValidationError {
            message: "Invalid videoId".to_string(),
            details: Some(json!({ "videoId": ["Must be a positive integer"] })),
        });
    }
    if let Some(progress) = body.progress_seconds {
        if progress < 0.0 || !progress.is_finite() {
            return Err(AppError::ValidationError {
                message: "Invalid videoId".to_string(),
                details: Some(json!({ "progressSeconds": ["Must be non-negative"] })),
            });
        }
    }

    let video = svc
        .get_video_by_id(body.video_id)
        .await?
        .ok_or_else(|| AppError::NotFound("Video not found".to_string()))?;

    let mut data_val = serde_json::to_value(&video)
        .map_err(|e| AppError::Internal(format!("Serialization error: {e}")))?;
    if let Some(obj) = data_val.as_object_mut() {
        obj.insert(
            "progressSeconds".to_string(),
            json!(body.progress_seconds.unwrap_or(0.0)),
        );
        obj.insert("recordedAt".to_string(), json!(Utc::now().to_rfc3339()));
    }

    Ok(Json(json!({
        "success": true,
        "data": data_val
    })))
}

pub async fn get_adblock_rules() -> Json<Value> {
    let rules = crate::utils::get_adblock_rules();
    Json(json!({
        "success": true,
        "data": rules
    }))
}

pub async fn refresh_adblock_rules() -> Json<Value> {
    let rules = crate::utils::refresh_adblock_rules();
    Json(json!({
        "success": true,
        "data": rules,
        "message": "Adblock rules refreshed"
    }))
}

pub async fn get_adblock_hosts() -> impl IntoResponse {
    let rules = crate::utils::get_adblock_rules();
    let body = crate::utils::generate_hosts_block(&rules);
    let mut headers = HeaderMap::new();
    headers.insert(
        header::CONTENT_TYPE,
        HeaderValue::from_static("text/plain; charset=utf-8"),
    );
    headers.insert(
        header::CONTENT_DISPOSITION,
        HeaderValue::from_static("attachment; filename=\"nexify-adblock-hosts.txt\""),
    );
    (headers, body)
}

pub async fn get_adblock_ublock() -> impl IntoResponse {
    let rules = crate::utils::get_adblock_rules();
    let body = crate::utils::generate_ublock_filters(&rules);
    let mut headers = HeaderMap::new();
    headers.insert(
        header::CONTENT_TYPE,
        HeaderValue::from_static("text/plain; charset=utf-8"),
    );
    (headers, body)
}

pub async fn get_watch_history(
    State(svc): State<VideoService>,
    Query(params): Query<WatchHistoryQueryParams>,
) -> Result<Json<Value>, AppError> {
    let page = params
        .page
        .as_deref()
        .and_then(|v| v.parse::<i64>().ok())
        .filter(|&n| n >= 1)
        .unwrap_or(1);
    let limit = params
        .limit
        .as_deref()
        .and_then(|v| v.parse::<i64>().ok())
        .filter(|&n| (1..=100).contains(&n))
        .unwrap_or(24);
    let include_completed = params
        .include_completed
        .as_deref()
        .map(|v| v.eq_ignore_ascii_case("true") || v == "1")
        .unwrap_or(false);

    let result = svc
        .get_watch_history_list(page, limit, include_completed)
        .await?;

    Ok(Json(json!({
        "success": true,
        "data": result.data,
        "pagination": result.pagination
    })))
}

pub async fn get_watch_history_by_video(
    State(svc): State<VideoService>,
    Path(raw_id): Path<String>,
) -> Result<Json<Value>, AppError> {
    let id = parse_positive_id(&raw_id, "Invalid video ID parameter")?;
    let entry = svc.get_watch_history_by_video(id).await?;
    Ok(Json(json!({
        "success": true,
        "data": entry
    })))
}

pub async fn upsert_watch_history(
    State(svc): State<VideoService>,
    body_bytes: Bytes,
) -> Result<Json<Value>, AppError> {
    let body: UpsertWatchHistoryBody = serde_json::from_slice(&body_bytes).map_err(|_| {
        AppError::BadRequest("Invalid watch history JSON payload".to_string())
    })?;

    if body.video_id <= 0 {
        return Err(AppError::ValidationError {
            message: "Invalid videoId".to_string(),
            details: Some(json!({ "videoId": ["Must be a positive integer"] })),
        });
    }

    let entry = svc.upsert_watch_history(&body).await?;
    Ok(Json(json!({
        "success": true,
        "data": entry
    })))
}

pub async fn delete_watch_history(
    State(svc): State<VideoService>,
    Path(raw_id): Path<String>,
) -> Result<Json<Value>, AppError> {
    let id = parse_positive_id(&raw_id, "Invalid video ID parameter")?;
    svc.delete_watch_history(id).await?;
    Ok(Json(json!({
        "success": true,
        "data": { "videoId": id },
        "message": "Watch history removed"
    })))
}

pub async fn get_playback_sessions(
    State(svc): State<VideoService>,
) -> Result<Json<Value>, AppError> {
    let sessions = svc.get_playback_sessions().await?;
    Ok(Json(json!({
        "success": true,
        "data": sessions
    })))
}

pub async fn create_playback_session(
    State(svc): State<VideoService>,
    Json(body): Json<CreatePlaybackSessionBody>,
) -> Result<Json<Value>, AppError> {
    if body.session_id.trim().is_empty() || body.video_id <= 0 {
        return Err(AppError::BadRequest(
            "Valid sessionId and positive videoId are required".to_string(),
        ));
    }
    let sessions = svc.create_playback_session(&body).await?;
    Ok(Json(json!({
        "success": true,
        "data": sessions
    })))
}

pub async fn update_playback_session(
    State(svc): State<VideoService>,
    Path(session_id): Path<String>,
    body_bytes: Bytes,
) -> Result<Json<Value>, AppError> {
    let body: UpdatePlaybackSessionBody = serde_json::from_slice(&body_bytes)
        .map_err(|_| AppError::BadRequest("Invalid playback session payload".to_string()))?;
    let updated = svc.update_playback_session(&session_id, &body).await?;
    if !updated {
        return Err(AppError::NotFound("Playback session not found".to_string()));
    }
    Ok(Json(json!({
        "success": true,
        "data": { "sessionId": session_id }
    })))
}

pub async fn close_playback_session(
    State(svc): State<VideoService>,
    Path(session_id): Path<String>,
) -> Result<Json<Value>, AppError> {
    svc.close_playback_session(&session_id).await?;
    Ok(Json(json!({
        "success": true,
        "data": { "sessionId": session_id, "isClosed": true }
    })))
}

pub async fn restore_playback_sessions(
    State(svc): State<VideoService>,
) -> Result<Json<Value>, AppError> {
    let sessions = svc.restore_playback_sessions().await?;
    Ok(Json(json!({
        "success": true,
        "data": sessions
    })))
}
