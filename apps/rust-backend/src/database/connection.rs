use std::time::Duration;

use sqlx::sqlite::{SqliteConnectOptions, SqlitePoolOptions};
use sqlx::{Row, SqlitePool};

use crate::config::AppConfig;

#[derive(Debug, Clone)]
pub struct DatabaseCapabilities {
    pub has_page_num_column: bool,
    pub has_fts5_table: bool,
    pub journal_mode: String,
}

pub async fn create_pool(cfg: &AppConfig) -> Result<SqlitePool, sqlx::Error> {
    let options = SqliteConnectOptions::new()
        .filename(&cfg.database_path)
        .read_only(cfg.sqlite_read_only)
        .create_if_missing(false)
        .foreign_keys(true)
        .busy_timeout(Duration::from_millis(cfg.sqlite_busy_timeout_ms))
        .pragma("temp_store", "MEMORY")
        .pragma("cache_size", "-16384")
        .pragma("mmap_size", "67108864");

    let pool = SqlitePoolOptions::new()
        .max_connections(cfg.sqlite_max_connections)
        .acquire_timeout(Duration::from_secs(5))
        .connect_with(options)
        .await?;

    tracing::info!(
        path = %cfg.database_path.display(),
        read_only = cfg.sqlite_read_only,
        max_connections = cfg.sqlite_max_connections,
        "Connected to SQLite database pool"
    );

    Ok(pool)
}

pub async fn detect_capabilities(pool: &SqlitePool) -> DatabaseCapabilities {
    let journal_mode = sqlx::query_scalar::<_, String>("PRAGMA journal_mode")
        .fetch_one(pool)
        .await
        .unwrap_or_else(|_| "unknown".to_string());

    if !journal_mode.eq_ignore_ascii_case("wal") {
        tracing::warn!(
            journal_mode = %journal_mode,
            "SQLite journal_mode is not WAL; concurrent reader/writer throughput may be reduced"
        );
    }

    let has_page_num_column = match sqlx::query("PRAGMA table_xinfo(videos)")
        .fetch_all(pool)
        .await
    {
        Ok(rows) => rows
            .iter()
            .any(|row| row.try_get::<String, _>("name").ok().as_deref() == Some("page_num")),
        Err(_) => false,
    };

    let has_fts5_table = match sqlx::query_scalar::<_, String>(
        "SELECT name FROM sqlite_master WHERE type='table' AND name='videos_fts'",
    )
    .fetch_optional(pool)
    .await
    {
        Ok(Some(_)) => sqlx::query("SELECT 1 FROM videos_fts LIMIT 1")
            .fetch_optional(pool)
            .await
            .is_ok(),
        _ => false,
    };

    tracing::info!(
        journal_mode = %journal_mode,
        has_page_num_column,
        has_fts5_table,
        "Detected SQLite capabilities"
    );

    DatabaseCapabilities {
        has_page_num_column,
        has_fts5_table,
        journal_mode,
    }
}

pub async fn get_data_version(pool: &SqlitePool) -> i64 {
    sqlx::query_scalar::<_, i64>("PRAGMA data_version")
        .fetch_one(pool)
        .await
        .unwrap_or(1)
}
