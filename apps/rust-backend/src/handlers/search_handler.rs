use axum::extract::{Query, State};
use axum::Json;
use serde_json::{json, Value};

use crate::errors::AppError;
use crate::models::{SearchQueryParams, SortOrder, ValidatedVideoQuery};
use crate::services::VideoService;

pub async fn search_videos(
    State(svc): State<VideoService>,
    Query(params): Query<SearchQueryParams>,
) -> Result<Json<Value>, AppError> {
    let q = params.q.unwrap_or_default();
    let len = q.chars().count();
    if len == 0 || len > 200 {
        return Err(AppError::BadRequest(
            "Query parameter q is required".to_string(),
        ));
    }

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

    let validated = ValidatedVideoQuery {
        page,
        limit,
        search: q,
        source: String::new(),
        sort: SortOrder::PageDesc,
    };

    let result = svc.get_videos(&validated).await?;
    Ok(Json(json!({
        "success": true,
        "data": result.data,
        "pagination": result.pagination
    })))
}
