use std::net::SocketAddr;

use cinelib_rust_backend::build_app;
use cinelib_rust_backend::config::AppConfig;
use cinelib_rust_backend::database::{apply_safe_migrations, create_pool, detect_capabilities};
use cinelib_rust_backend::repositories::VideoRepository;
use cinelib_rust_backend::services::VideoService;
use tokio::net::TcpListener;
use tracing_subscriber::EnvFilter;

#[tokio::main]
async fn main() {
    let cfg = AppConfig::from_env().expect("Failed to load configuration");

    init_tracing(&cfg.log_format);

    let pool = create_pool(&cfg)
        .await
        .expect("Failed to initialize SQLite connection pool");

    if !cfg.sqlite_read_only {
        if let Err(err) = apply_safe_migrations(&pool).await {
            tracing::warn!(error = %err, "Safe migrations skipped or partially applied");
        }
    }

    let caps = detect_capabilities(&pool).await;
    let repo = VideoRepository::new(pool, caps);
    let service = VideoService::new(repo);
    let app = build_app(service, cfg.request_timeout_secs);

    let addr: SocketAddr = format!("{}:{}", cfg.host, cfg.port)
        .parse()
        .expect("Invalid HOST:PORT bind address");

    let listener = TcpListener::bind(addr)
        .await
        .expect("Failed to bind TCP listener");

    tracing::info!("CineLib Rust Backend listening on http://{}", addr);

    axum::serve(listener, app)
        .with_graceful_shutdown(shutdown_signal())
        .await
        .expect("Axum server exited unexpectedly");

    tracing::info!("CineLib Rust Backend shut down gracefully");
}

fn init_tracing(log_format: &str) {
    let filter = EnvFilter::try_from_default_env()
        .unwrap_or_else(|_| EnvFilter::new("cinelib_rust_backend=info,tower_http=info"));

    if log_format.eq_ignore_ascii_case("json") {
        tracing_subscriber::fmt()
            .with_env_filter(filter)
            .json()
            .init();
    } else {
        tracing_subscriber::fmt()
            .with_env_filter(filter)
            .init();
    }
}

async fn shutdown_signal() {
    let ctrl_c = async {
        tokio::signal::ctrl_c()
            .await
            .expect("Failed to install Ctrl+C handler");
    };

    #[cfg(unix)]
    let terminate = async {
        tokio::signal::unix::signal(tokio::signal::unix::SignalKind::terminate())
            .expect("Failed to install SIGTERM handler")
            .recv()
            .await;
    };

    #[cfg(not(unix))]
    let terminate = std::future::pending::<()>();

    tokio::select! {
        _ = ctrl_c => {},
        _ = terminate => {},
    }

    tracing::info!("Shutdown signal received, draining active connections...");
}
