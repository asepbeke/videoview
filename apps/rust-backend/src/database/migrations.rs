use sqlx::{Row, SqlitePool};

/// Applies non-destructive indexes and FTS5 trigram search table when the pool is writable.
/// Preserves 100% compatibility with external scraper INSERT statements.
pub async fn apply_safe_migrations(pool: &SqlitePool) -> Result<(), sqlx::Error> {
    sqlx::query("PRAGMA journal_mode = WAL;").execute(pool).await?;
    sqlx::query("PRAGMA synchronous = NORMAL;").execute(pool).await?;

    let cols = sqlx::query("PRAGMA table_xinfo(videos)")
        .fetch_all(pool)
        .await?;
    let has_page_num = cols
        .iter()
        .any(|row| row.try_get::<String, _>("name").ok().as_deref() == Some("page_num"));

    if !has_page_num {
        sqlx::query(
            r#"
            ALTER TABLE videos ADD COLUMN page_num INTEGER GENERATED ALWAYS AS (
                CASE WHEN instr(source_page, '/page-') > 0
                THEN CAST(substr(source_page, instr(source_page, '/page-') + 6) AS INTEGER)
                ELSE 0 END
            ) VIRTUAL
            "#,
        )
        .execute(pool)
        .await?;
    }

    sqlx::query("CREATE INDEX IF NOT EXISTS idx_videos_provider ON videos(provider)")
        .execute(pool)
        .await?;
    sqlx::query("CREATE INDEX IF NOT EXISTS idx_videos_username ON videos(username)")
        .execute(pool)
        .await?;
    sqlx::query("CREATE INDEX IF NOT EXISTS idx_videos_page_num_id ON videos(page_num DESC, id DESC)")
        .execute(pool)
        .await?;

    let fts5_supported = sqlx::query_scalar::<_, i64>(
        "SELECT sqlite_compileoption_used('ENABLE_FTS5')",
    )
    .fetch_one(pool)
    .await
    .unwrap_or(0)
        == 1;

    if fts5_supported {
        let fts_exists = sqlx::query_scalar::<_, String>(
            "SELECT name FROM sqlite_master WHERE type='table' AND name='videos_fts'",
        )
        .fetch_optional(pool)
        .await?
        .is_some();

        if !fts_exists {
            sqlx::query(
                r#"
                CREATE VIRTUAL TABLE videos_fts USING fts5(
                    post_title,
                    username,
                    link_name,
                    content='videos',
                    content_rowid='id',
                    tokenize='trigram'
                )
                "#,
            )
            .execute(pool)
            .await?;

            sqlx::query("INSERT INTO videos_fts(videos_fts) VALUES('rebuild')")
                .execute(pool)
                .await?;
        }

        sqlx::query(
            r#"
            CREATE TRIGGER IF NOT EXISTS videos_ai AFTER INSERT ON videos BEGIN
                INSERT INTO videos_fts(rowid, post_title, username, link_name)
                VALUES (new.id, new.post_title, new.username, new.link_name);
            END
            "#,
        )
        .execute(pool)
        .await?;

        sqlx::query(
            r#"
            CREATE TRIGGER IF NOT EXISTS videos_ad AFTER DELETE ON videos BEGIN
                INSERT INTO videos_fts(videos_fts, rowid, post_title, username, link_name)
                VALUES ('delete', old.id, old.post_title, old.username, old.link_name);
            END
            "#,
        )
        .execute(pool)
        .await?;

        sqlx::query(
            r#"
            CREATE TRIGGER IF NOT EXISTS videos_au AFTER UPDATE ON videos BEGIN
                INSERT INTO videos_fts(videos_fts, rowid, post_title, username, link_name)
                VALUES ('delete', old.id, old.post_title, old.username, old.link_name);
                INSERT INTO videos_fts(rowid, post_title, username, link_name)
                VALUES (new.id, new.post_title, new.username, new.link_name);
            END
            "#,
        )
        .execute(pool)
        .await?;
    }

    // Separate favorite_videos table referencing videos(id) with ON DELETE CASCADE
    sqlx::query(
        r#"
        CREATE TABLE IF NOT EXISTS favorite_videos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            video_id INTEGER NOT NULL UNIQUE,
            created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
            FOREIGN KEY (video_id) REFERENCES videos(id) ON DELETE CASCADE
        )
        "#,
    )
    .execute(pool)
    .await?;

    sqlx::query(
        "CREATE INDEX IF NOT EXISTS idx_favorite_videos_created_at ON favorite_videos(created_at DESC, id DESC)",
    )
    .execute(pool)
    .await?;

    // Separate watch_history table referencing videos(id) with ON DELETE CASCADE
    sqlx::query(
        r#"
        CREATE TABLE IF NOT EXISTS watch_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            video_id INTEGER NOT NULL UNIQUE,
            current_time REAL NOT NULL DEFAULT 0.0,
            duration REAL NOT NULL DEFAULT 0.0,
            progress REAL NOT NULL DEFAULT 0.0,
            status TEXT NOT NULL DEFAULT 'paused' CHECK (status IN ('playing', 'paused', 'completed')),
            last_watched_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
            created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
            updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
            FOREIGN KEY (video_id) REFERENCES videos(id) ON DELETE CASCADE
        )
        "#,
    )
    .execute(pool)
    .await?;

    sqlx::query(
        "CREATE INDEX IF NOT EXISTS idx_watch_history_last_watched ON watch_history(status, last_watched_at DESC, id DESC)",
    )
    .execute(pool)
    .await?;

    // Separate playback_sessions table for browser-style multi-tab player
    sqlx::query(
        r#"
        CREATE TABLE IF NOT EXISTS playback_sessions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            session_id TEXT NOT NULL UNIQUE,
            video_id INTEGER NOT NULL,
            "current_time" REAL NOT NULL DEFAULT 0.0,
            duration REAL NOT NULL DEFAULT 0.0,
            status TEXT NOT NULL DEFAULT 'paused' CHECK (status IN ('playing', 'paused', 'completed')),
            is_active INTEGER NOT NULL DEFAULT 0,
            is_closed INTEGER NOT NULL DEFAULT 0,
            last_watched_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
            created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
            updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
            FOREIGN KEY (video_id) REFERENCES videos(id) ON DELETE CASCADE
        )
        "#,
    )
    .execute(pool)
    .await?;

    sqlx::query(
        "CREATE INDEX IF NOT EXISTS idx_playback_sessions_open ON playback_sessions(is_closed, last_watched_at DESC, id DESC)",
    )
    .execute(pool)
    .await?;

    Ok(())
}
