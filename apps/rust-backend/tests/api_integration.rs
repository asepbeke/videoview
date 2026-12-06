use std::path::PathBuf;

use axum::body::Body;
use axum::http::{Request, StatusCode};
use cinelib_rust_backend::build_app;
use cinelib_rust_backend::config::AppConfig;
use cinelib_rust_backend::database::{create_pool, detect_capabilities};
use cinelib_rust_backend::models::SortOrder;
use cinelib_rust_backend::repositories::VideoRepository;
use cinelib_rust_backend::services::VideoService;
use cinelib_rust_backend::utils::{classify_playback_url, extract_page_number};
use http_body_util::BodyExt;
use serde_json::Value;
use tower::ServiceExt;

async fn setup_test_app() -> axum::Router {
    use std::sync::atomic::{AtomicU64, Ordering};
    static COUNTER: AtomicU64 = AtomicU64::new(0);

    let src_db = PathBuf::from("../../data/videos.db");
    assert!(
        src_db.exists(),
        "Expected test database at ../../data/videos.db"
    );
    let seq = COUNTER.fetch_add(1, Ordering::Relaxed);
    let tmp_db = std::env::temp_dir().join(format!("cinelib_api_test_{}_{seq}.db", std::process::id()));
    std::fs::copy(&src_db, &tmp_db).expect("Copy test DB");

    let cfg = AppConfig {
        host: "127.0.0.1".to_string(),
        port: 3001,
        request_timeout_secs: 15,
        database_path: tmp_db,
        sqlite_max_connections: 4,
        sqlite_busy_timeout_ms: 5000,
        sqlite_read_only: false,
        log_format: "pretty".to_string(),
    };

    let pool = create_pool(&cfg).await.expect("SQLite pool failed");
    let caps = detect_capabilities(&pool).await;
    let repo = VideoRepository::new(pool, caps);
    let svc = VideoService::new(repo);
    build_app(svc, cfg.request_timeout_secs)
}

async fn send_json(app: &axum::Router, req: Request<Body>) -> (StatusCode, Value) {
    let res = app.clone().oneshot(req).await.unwrap();
    let status = res.status();
    let bytes = res.into_body().collect().await.unwrap().to_bytes();
    let json: Value = serde_json::from_slice(&bytes).expect("Valid JSON response");
    (status, json)
}

#[test]
fn unit_extract_page_number_and_sort_order() {
    assert_eq!(extract_page_number(Some("https://forum.test/page-42")), 42);
    assert_eq!(extract_page_number(Some("https://forum.test/no-page")), 0);
    assert_eq!(extract_page_number(None), 0);
    assert_eq!(SortOrder::parse("page_desc"), Some(SortOrder::PageDesc));
    assert_eq!(SortOrder::parse("invalid"), None);
}

#[test]
fn unit_classify_playback_url() {
    let mp4 = classify_playback_url("https://cdn.test/video.mp4", "cdn");
    assert!(mp4.is_embeddable);
    assert!(!mp4.requires_external_open);

    let vidara = classify_playback_url("https://vidara.to/v/abc123", "vidara.to");
    assert_eq!(vidara.stream_url, "https://vidara.to/e/abc123");
    assert!(vidara.is_embeddable);
}

#[test]
fn unit_adblock_never_blocks_video_cdns() {
    use cinelib_rust_backend::utils::{
        generate_hosts_block, get_adblock_rules, is_confirmed_ad_url,
        normalize_and_validate_hostname,
    };

    assert_eq!(
        normalize_and_validate_hostname("https://*.AcsCdn.com:8443/script/aclib.js?x=1"),
        Some("acscdn.com".to_string())
    );
    assert_eq!(normalize_and_validate_hostname("localhost"), None);
    assert_eq!(normalize_and_validate_hostname("bad host!"), None);

    assert!(is_confirmed_ad_url("https://acscdn.com/script/aclib.js"));
    assert!(is_confirmed_ad_url("https://qje11lmxzux0.l4.adsco.re/"));
    assert!(is_confirmed_ad_url("https://inkvm.com/afu.php?zoneid=1"));

    assert!(!is_confirmed_ad_url("https://vidara.to/e/iEXrjJFPbIWwJ"));
    assert!(!is_confirmed_ad_url("https://playmogo.com/e/abc123"));
    assert!(!is_confirmed_ad_url("https://s14sg150.u9gbsaiobg.com/hls/master.m3u8"));
    assert!(!is_confirmed_ad_url("https://ssl.p.jwpcdn.com/player/v/8.36.2/jwplayer.js"));

    let rules = get_adblock_rules();
    let hosts = generate_hosts_block(&rules);
    assert!(hosts.contains("# BEGIN NEXIFY ADBLOCK"));
    assert!(hosts.contains("0.0.0.0 acscdn.com"));
    assert!(!hosts.contains("0.0.0.0 vidara.to"));
    assert!(hosts.contains("# END NEXIFY ADBLOCK"));
}

#[tokio::test]
async fn integration_all_endpoints_and_contracts() {
    let app = setup_test_app().await;

    // 1. Health
    let (status, health) = send_json(
        &app,
        Request::builder().uri("/api/health").body(Body::empty()).unwrap(),
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(health["success"], true);
    assert_eq!(health["data"]["status"], "healthy");
    assert!(health["data"]["totalRecords"].as_i64().unwrap() > 0);

    // 2. Videos listing & pagination
    let (status, videos) = send_json(
        &app,
        Request::builder()
            .uri("/api/videos?page=1&limit=5")
            .body(Body::empty())
            .unwrap(),
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(videos["success"], true);
    assert_eq!(videos["data"].as_array().unwrap().len(), 5);
    assert_eq!(videos["pagination"]["page"], 1);
    assert_eq!(videos["pagination"]["limit"], 5);

    let sample_id = videos["data"][0]["id"].as_i64().unwrap();

    // Invalid page -> 400
    let (status, _) = send_json(
        &app,
        Request::builder()
            .uri("/api/videos?page=0")
            .body(Body::empty())
            .unwrap(),
    )
    .await;
    assert_eq!(status, StatusCode::BAD_REQUEST);

    // 3. Video detail & playback & related
    let (status, detail) = send_json(
        &app,
        Request::builder()
            .uri(format!("/api/videos/{sample_id}"))
            .body(Body::empty())
            .unwrap(),
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(detail["data"]["video"]["id"], sample_id);
    assert!(detail["data"]["related"].is_array());

    let (status, playback) = send_json(
        &app,
        Request::builder()
            .uri(format!("/api/videos/{sample_id}/playback"))
            .body(Body::empty())
            .unwrap(),
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(playback["data"]["id"], sample_id);
    assert!(playback["data"]["playback"]["streamUrl"].is_string());

    let (status, related) = send_json(
        &app,
        Request::builder()
            .uri(format!("/api/videos/related/{sample_id}"))
            .body(Body::empty())
            .unwrap(),
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    assert!(related["data"].is_array());

    // 4. Featured, Recent, Sources, Categories
    for ep in [
        "/api/videos/featured",
        "/api/videos/recent",
        "/api/sources",
        "/api/categories",
    ] {
        let (status, body) = send_json(
            &app,
            Request::builder().uri(ep).body(Body::empty()).unwrap(),
        )
        .await;
        assert_eq!(status, StatusCode::OK, "Failed endpoint {ep}");
        assert_eq!(body["success"], true);
        assert!(body["data"].is_array());
    }

    // 5. Search
    let (status, search) = send_json(
        &app,
        Request::builder()
            .uri("/api/search?q=2026")
            .body(Body::empty())
            .unwrap(),
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(search["success"], true);

    let (status, _) = send_json(
        &app,
        Request::builder()
            .uri("/api/search?q=")
            .body(Body::empty())
            .unwrap(),
    )
    .await;
    assert_eq!(status, StatusCode::BAD_REQUEST);

    // 6. Favorites & History (legacy GET / POST)
    let (status, fav_get) = send_json(
        &app,
        Request::builder()
            .uri("/api/favorites")
            .body(Body::empty())
            .unwrap(),
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    assert!(fav_get["data"].is_array());

    let (status, fav_post) = send_json(
        &app,
        Request::builder()
            .method("POST")
            .uri("/api/favorites")
            .header("content-type", "application/json")
            .body(Body::from(format!(r#"{{"videoId":{sample_id}}}"#)))
            .unwrap(),
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(fav_post["data"]["id"], sample_id);

    let (status, hist_post) = send_json(
        &app,
        Request::builder()
            .method("POST")
            .uri("/api/history")
            .header("content-type", "application/json")
            .body(Body::from(format!(
                r#"{{"videoId":{sample_id},"progressSeconds":42}}"#
            )))
            .unwrap(),
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(hist_post["data"]["progressSeconds"], 42.0);
}

#[tokio::test]
async fn integration_concurrent_requests() {
    let app = setup_test_app().await;
    let mut handles = Vec::with_capacity(50);

    for i in 0..50 {
        let app_clone = app.clone();
        handles.push(tokio::spawn(async move {
            let uri = match i % 4 {
                0 => "/api/videos?page=1&limit=24",
                1 => "/api/videos/featured",
                2 => "/api/search?q=2026",
                _ => "/api/sources",
            };
            let res = app_clone
                .oneshot(Request::builder().uri(uri).body(Body::empty()).unwrap())
                .await
                .unwrap();
            assert_eq!(res.status(), StatusCode::OK);
        }));
    }

    for h in handles {
        h.await.unwrap();
    }
}

#[tokio::test]
async fn integration_favorites_crud_idempotency_and_cascade() {
    use cinelib_rust_backend::database::apply_safe_migrations;
    use sqlx::Row;

    let src_db = PathBuf::from("../../data/videos.db");
    let tmp_db = std::env::temp_dir().join("cinelib_fav_test.db");
    std::fs::copy(&src_db, &tmp_db).expect("Copy test DB");

    let cfg = AppConfig {
        host: "127.0.0.1".to_string(),
        port: 3095,
        request_timeout_secs: 15,
        database_path: tmp_db.clone(),
        sqlite_max_connections: 4,
        sqlite_busy_timeout_ms: 5000,
        sqlite_read_only: false,
        log_format: "pretty".to_string(),
    };

    let pool = create_pool(&cfg).await.expect("Pool failed");
    apply_safe_migrations(&pool).await.expect("Migrations failed");
    let caps = detect_capabilities(&pool).await;
    let repo = VideoRepository::new(pool.clone(), caps);
    let svc = VideoService::new(repo);
    let app = build_app(svc, cfg.request_timeout_secs);

    // Pick an existing video ID
    let (_, list_json) = send_json(
        &app,
        Request::builder()
            .uri("/api/videos?page=1&limit=1")
            .body(Body::empty())
            .unwrap(),
    )
    .await;
    let vid = list_json["data"][0]["id"].as_i64().unwrap();

    // 1. Initially not favorite
    let (status, st0) = send_json(
        &app,
        Request::builder()
            .uri(format!("/api/favorites/{vid}"))
            .body(Body::empty())
            .unwrap(),
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(st0["data"]["isFavorite"], false);

    // 2. Add favorite (POST) + idempotent duplicate POST
    for _ in 0..2 {
        let (status, add_res) = send_json(
            &app,
            Request::builder()
                .method("POST")
                .uri(format!("/api/favorites/{vid}"))
                .body(Body::empty())
                .unwrap(),
        )
        .await;
        assert_eq!(status, StatusCode::OK);
        assert_eq!(add_res["data"]["isFavorite"], true);
    }

    // Verify no duplicate row in favorite_videos
    let fav_count = sqlx::query("SELECT count(*) as c FROM favorite_videos WHERE video_id = ?")
        .bind(vid)
        .fetch_one(&pool)
        .await
        .unwrap()
        .get::<i64, _>("c");
    assert_eq!(fav_count, 1);

    // 3. List favorites (pagination + search)
    let (status, fav_list) = send_json(
        &app,
        Request::builder()
            .uri("/api/favorites?page=1&limit=10&sort=newest")
            .body(Body::empty())
            .unwrap(),
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(fav_list["pagination"]["total"], 1);
    assert_eq!(fav_list["data"][0]["id"], vid);
    assert!(fav_list["data"][0]["favoritedAt"].is_string());

    // 4. Delete favorite (DELETE)
    let (status, del_res) = send_json(
        &app,
        Request::builder()
            .method("DELETE")
            .uri(format!("/api/favorites/{vid}"))
            .body(Body::empty())
            .unwrap(),
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(del_res["data"]["isFavorite"], false);

    // 5. Re-add then delete parent video -> verify ON DELETE CASCADE removes orphan
    let _ = send_json(
        &app,
        Request::builder()
            .method("POST")
            .uri(format!("/api/favorites/{vid}"))
            .body(Body::empty())
            .unwrap(),
    )
    .await;
    sqlx::query("DELETE FROM videos WHERE id = ?")
        .bind(vid)
        .execute(&pool)
        .await
        .unwrap();
    let orphan_count = sqlx::query("SELECT count(*) as c FROM favorite_videos WHERE video_id = ?")
        .bind(vid)
        .fetch_one(&pool)
        .await
        .unwrap()
        .get::<i64, _>("c");
    assert_eq!(orphan_count, 0);

    pool.close().await;
    let _ = std::fs::remove_file(&tmp_db);
}

#[tokio::test]
async fn integration_watch_history_upsert_resume_and_multiple_videos() {
    use cinelib_rust_backend::database::apply_safe_migrations;

    let src_db = PathBuf::from("../../data/videos.db");
    let tmp_db = std::env::temp_dir().join(format!("cinelib_wh_test_{}.db", std::process::id()));
    std::fs::copy(&src_db, &tmp_db).expect("Copy test DB");

    let cfg = AppConfig {
        host: "127.0.0.1".to_string(),
        port: 3094,
        request_timeout_secs: 15,
        database_path: tmp_db.clone(),
        sqlite_max_connections: 4,
        sqlite_busy_timeout_ms: 5000,
        sqlite_read_only: false,
        log_format: "pretty".to_string(),
    };

    let pool = create_pool(&cfg).await.expect("Pool failed");
    apply_safe_migrations(&pool).await.expect("Migrations failed");
    let caps = detect_capabilities(&pool).await;
    let repo = VideoRepository::new(pool.clone(), caps);
    let svc = VideoService::new(repo);
    let app = build_app(svc, cfg.request_timeout_secs);

    let (_, list_json) = send_json(
        &app,
        Request::builder()
            .uri("/api/videos?page=1&limit=2")
            .body(Body::empty())
            .unwrap(),
    )
    .await;
    let vid1 = list_json["data"][0]["id"].as_i64().unwrap();
    let vid2 = list_json["data"][1]["id"].as_i64().unwrap();

    // 1. Upsert playback for vid1 (paused at 1115s / 2400s)
    let (status, up1) = send_json(
        &app,
        Request::builder()
            .method("POST")
            .uri("/api/watch-history")
            .header("content-type", "application/json")
            .body(Body::from(format!(
                r#"{{"videoId":{vid1},"currentTime":1115.0,"duration":2400.0,"status":"paused"}}"#
            )))
            .unwrap(),
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(up1["data"]["currentTime"], 1115.0);
    assert_eq!(up1["data"]["status"], "paused");

    // 2. Upsert playback for vid2 (playing at 300s / 1200s)
    let (status, _) = send_json(
        &app,
        Request::builder()
            .method("POST")
            .uri("/api/watch-history")
            .header("content-type", "application/json")
            .body(Body::from(format!(
                r#"{{"videoId":{vid2},"currentTime":300.0,"duration":1200.0,"status":"playing"}}"#
            )))
            .unwrap(),
    )
    .await;
    assert_eq!(status, StatusCode::OK);

    // 3. Verify separate positions per video
    let (status, g1) = send_json(
        &app,
        Request::builder()
            .uri(format!("/api/watch-history/{vid1}"))
            .body(Body::empty())
            .unwrap(),
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(g1["data"]["currentTime"], 1115.0);

    let (status, g2) = send_json(
        &app,
        Request::builder()
            .uri(format!("/api/watch-history/{vid2}"))
            .body(Body::empty())
            .unwrap(),
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(g2["data"]["currentTime"], 300.0);

    // 4. Mark vid2 completed -> excluded from Continue Watching default list
    let _ = send_json(
        &app,
        Request::builder()
            .method("POST")
            .uri("/api/watch-history")
            .header("content-type", "application/json")
            .body(Body::from(format!(
                r#"{{"videoId":{vid2},"currentTime":1200.0,"duration":1200.0,"status":"completed"}}"#
            )))
            .unwrap(),
    )
    .await;

    let (status, cw) = send_json(
        &app,
        Request::builder()
            .uri("/api/watch-history")
            .body(Body::empty())
            .unwrap(),
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(cw["pagination"]["total"], 1);
    assert_eq!(cw["data"][0]["videoId"], vid1);

    // 5. Delete vid1 from watch history
    let (status, _) = send_json(
        &app,
        Request::builder()
            .method("DELETE")
            .uri(format!("/api/watch-history/{vid1}"))
            .body(Body::empty())
            .unwrap(),
    )
    .await;
    assert_eq!(status, StatusCode::OK);

    pool.close().await;
    let _ = std::fs::remove_file(&tmp_db);
}

#[tokio::test]
async fn integration_playback_sessions_multi_tab_and_restore() {
    use cinelib_rust_backend::database::apply_safe_migrations;

    let src_db = PathBuf::from("../../data/videos.db");
    let tmp_db = std::env::temp_dir().join(format!("cinelib_ps_test_{}.db", std::process::id()));
    std::fs::copy(&src_db, &tmp_db).expect("Copy test DB");

    let cfg = AppConfig {
        host: "127.0.0.1".to_string(),
        port: 3093,
        request_timeout_secs: 15,
        database_path: tmp_db.clone(),
        sqlite_max_connections: 4,
        sqlite_busy_timeout_ms: 5000,
        sqlite_read_only: false,
        log_format: "pretty".to_string(),
    };

    let pool = create_pool(&cfg).await.expect("Pool failed");
    apply_safe_migrations(&pool).await.expect("Migrations failed");
    let caps = detect_capabilities(&pool).await;
    let repo = VideoRepository::new(pool.clone(), caps);
    let svc = VideoService::new(repo);
    let app = build_app(svc, cfg.request_timeout_secs);

    let (_, list_json) = send_json(
        &app,
        Request::builder()
            .uri("/api/videos?page=1&limit=2")
            .body(Body::empty())
            .unwrap(),
    )
    .await;
    let vid_a = list_json["data"][0]["id"].as_i64().unwrap();
    let vid_b = list_json["data"][1]["id"].as_i64().unwrap();

    // 1. Open Tab 1 (Video A) and Tab 2 (Video B)
    let (s1, _) = send_json(
        &app,
        Request::builder()
            .method("POST")
            .uri("/api/playback/sessions")
            .header("content-type", "application/json")
            .body(Body::from(format!(
                r#"{{"sessionId":"tab-a","videoId":{vid_a},"currentTime":755.0,"duration":1800.0,"status":"playing","isActive":true}}"#
            )))
            .unwrap(),
    )
    .await;
    assert_eq!(s1, StatusCode::OK);

    let (s2, _) = send_json(
        &app,
        Request::builder()
            .method("POST")
            .uri("/api/playback/sessions")
            .header("content-type", "application/json")
            .body(Body::from(format!(
                r#"{{"sessionId":"tab-b","videoId":{vid_b},"currentTime":320.0,"duration":900.0,"status":"playing","isActive":true}}"#
            )))
            .unwrap(),
    )
    .await;
    assert_eq!(s2, StatusCode::OK);

    // 2. Restore sessions -> all playing sessions become paused, positions preserved
    let (sr, res_restore) = send_json(
        &app,
        Request::builder()
            .method("POST")
            .uri("/api/playback/sessions/restore")
            .body(Body::empty())
            .unwrap(),
    )
    .await;
    assert_eq!(sr, StatusCode::OK);
    let arr = res_restore["data"].as_array().unwrap();
    assert_eq!(arr.len(), 2);
    assert_eq!(arr[0]["sessionId"], "tab-a");
    assert_eq!(arr[0]["currentTime"], 755.0);
    assert_eq!(arr[0]["status"], "paused");
    assert_eq!(arr[1]["sessionId"], "tab-b");
    assert_eq!(arr[1]["currentTime"], 320.0);
    assert_eq!(arr[1]["status"], "paused");

    // 3. Close Tab 1 -> Tab 2 remains open
    let (sc, _) = send_json(
        &app,
        Request::builder()
            .method("DELETE")
            .uri("/api/playback/sessions/tab-a")
            .body(Body::empty())
            .unwrap(),
    )
    .await;
    assert_eq!(sc, StatusCode::OK);

    let (sg, res_get) = send_json(
        &app,
        Request::builder()
            .uri("/api/playback/sessions")
            .body(Body::empty())
            .unwrap(),
    )
    .await;
    assert_eq!(sg, StatusCode::OK);
    let remaining = res_get["data"].as_array().unwrap();
    assert_eq!(remaining.len(), 1);
    assert_eq!(remaining[0]["sessionId"], "tab-b");

    pool.close().await;
    let _ = std::fs::remove_file(&tmp_db);
}
