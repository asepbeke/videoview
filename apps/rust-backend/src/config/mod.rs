use std::env;
use std::path::PathBuf;

#[derive(Debug, Clone)]
pub struct AppConfig {
    pub host: String,
    pub port: u16,
    pub request_timeout_secs: u64,
    pub database_path: PathBuf,
    pub sqlite_max_connections: u32,
    pub sqlite_busy_timeout_ms: u64,
    pub sqlite_read_only: bool,
    pub log_format: String,
}

impl AppConfig {
    pub fn from_env() -> Result<Self, String> {
        let _ = dotenvy::dotenv();
        let _ = dotenvy::from_filename("../../.env");
        let _ = dotenvy::from_filename("../../../.env");

        let host = env::var("HOST").unwrap_or_else(|_| "127.0.0.1".to_string());
        let port = env::var("PORT")
            .ok()
            .and_then(|v| v.parse::<u16>().ok())
            .unwrap_or(3001);
        let request_timeout_secs = env::var("REQUEST_TIMEOUT_SECS")
            .ok()
            .and_then(|v| v.parse::<u64>().ok())
            .unwrap_or(15);
        let sqlite_max_connections = env::var("SQLITE_MAX_CONNECTIONS")
            .ok()
            .and_then(|v| v.parse::<u32>().ok())
            .unwrap_or(8);
        let sqlite_busy_timeout_ms = env::var("SQLITE_BUSY_TIMEOUT_MS")
            .ok()
            .and_then(|v| v.parse::<u64>().ok())
            .unwrap_or(5000);
        let sqlite_read_only = env::var("SQLITE_READ_ONLY")
            .map(|v| v.eq_ignore_ascii_case("true") || v == "1")
            .unwrap_or(false);
        let log_format = env::var("LOG_FORMAT").unwrap_or_else(|_| "pretty".to_string());

        let database_path = resolve_database_path()?;

        Ok(Self {
            host,
            port,
            request_timeout_secs,
            database_path,
            sqlite_max_connections,
            sqlite_busy_timeout_ms,
            sqlite_read_only,
            log_format,
        })
    }
}

fn resolve_database_path() -> Result<PathBuf, String> {
    let env_path = env::var("DATABASE_PATH").ok().filter(|s| !s.trim().is_empty());

    let mut candidates: Vec<PathBuf> = Vec::new();
    if let Some(p) = env_path {
        candidates.push(PathBuf::from(p));
    }
    candidates.push(PathBuf::from("data/videos.db"));
    candidates.push(PathBuf::from("../../data/videos.db"));
    candidates.push(PathBuf::from(r"C:\Users\ASUS\Documents\agent\scrap\videos.db"));

    for candidate in &candidates {
        if candidate.exists() {
            return Ok(candidate.clone());
        }
    }

    let joined = candidates
        .iter()
        .map(|p| p.display().to_string())
        .collect::<Vec<_>>()
        .join(", ");
    Err(format!(
        "[DATABASE FATAL] No SQLite database found in candidate paths: {joined}"
    ))
}
