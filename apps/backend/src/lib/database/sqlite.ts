import fs from 'fs';
import path from 'path';

// Node 22+ built-in SQLite
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require('node:sqlite');

export interface DatabaseCapabilities {
  hasPageNumColumn: boolean;
  hasFts5Table: boolean;
  journalMode: string;
}

interface SqliteSingletonState {
  db: any;
  dbPath: string;
  stmtCache: Map<string, any>;
  capabilities: DatabaseCapabilities;
  lastVersionCheckAt: number;
  cachedDataVersion: number;
}

const globalForSqlite = globalThis as unknown as {
  __cinelibSqliteState?: SqliteSingletonState;
};

function readRootEnvDatabasePath(): string | undefined {
  const envFiles = [
    path.resolve(process.cwd(), '.env'),
    path.resolve(process.cwd(), '..', '..', '.env')
  ];
  for (const envFile of envFiles) {
    if (fs.existsSync(envFile)) {
      const content = fs.readFileSync(envFile, 'utf-8');
      const match = content.match(/^DATABASE_PATH=(.+)$/m);
      if (match && match[1]) {
        return match[1].trim().replace(/^["']|["']$/g, '');
      }
    }
  }
  return undefined;
}

function resolveDatabasePathOnce(): string {
  const envPath = process.env.DATABASE_PATH || readRootEnvDatabasePath();
  const candidatePaths = [
    envPath,
    'C:\\Users\\ASUS\\Documents\\agent\\scrap\\videos.db',
    path.resolve(process.cwd(), 'data', 'videos.db'),
    path.resolve(process.cwd(), '..', '..', 'data', 'videos.db')
  ].filter(Boolean) as string[];

  const found = candidatePaths.find((p) => fs.existsSync(p));
  if (!found) {
    throw new Error(
      `[DATABASE FATAL] No SQLite database found in candidate paths: ${candidatePaths.join(', ')}`
    );
  }

  return found;
}

function detectCapabilities(db: any): DatabaseCapabilities {
  let journalMode = 'unknown';
  try {
    const jm = db.prepare('PRAGMA journal_mode').get();
    if (jm && typeof jm.journal_mode === 'string') {
      journalMode = jm.journal_mode;
    }
  } catch {
    // Ignore pragma read failure
  }

  if (journalMode.toLowerCase() !== 'wal') {
    console.warn(
      `[Next.js SQLite] Warning: journal_mode is '${journalMode}' (expected 'wal' for optimal concurrent reads).`
    );
  }

  let hasPageNumColumn = false;
  try {
    const columns = db.prepare('PRAGMA table_info(videos)').all() as Array<{ name: string }>;
    hasPageNumColumn = columns.some((c) => c.name === 'page_num');
  } catch {
    hasPageNumColumn = false;
  }

  let hasFts5Table = false;
  try {
    const ftsRow = db
      .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='videos_fts'")
      .get();
    if (ftsRow) {
      db.prepare('SELECT 1 FROM videos_fts LIMIT 1').get();
      hasFts5Table = true;
    }
  } catch {
    hasFts5Table = false;
  }

  return { hasPageNumColumn, hasFts5Table, journalMode };
}

function applyReadOnlyPragmas(db: any): void {
  const pragmas = [
    'PRAGMA mmap_size = 67108864',
    'PRAGMA temp_store = MEMORY',
    'PRAGMA cache_size = -16384',
    'PRAGMA busy_timeout = 5000'
  ];
  for (const pragma of pragmas) {
    try {
      db.exec(pragma);
    } catch (err: any) {
      console.warn(`[Next.js SQLite] Could not apply '${pragma}':`, err?.message || err);
    }
  }
}

function initSingleton(): SqliteSingletonState {
  const dbPath = resolveDatabasePathOnce();
  console.log(`[Next.js SQLite] Initializing read-only singleton connection to: ${dbPath}`);

  const db = new DatabaseSync(dbPath, { readOnly: true });
  applyReadOnlyPragmas(db);
  const capabilities = detectCapabilities(db);

  let dataVersion = 1;
  try {
    const dv = db.prepare('PRAGMA data_version').get();
    if (dv && typeof dv.data_version === 'number') {
      dataVersion = dv.data_version;
    }
  } catch {
    dataVersion = 1;
  }

  console.log(
    `[Next.js SQLite] Ready (journal=${capabilities.journalMode}, page_num=${capabilities.hasPageNumColumn}, fts5=${capabilities.hasFts5Table})`
  );

  return {
    db,
    dbPath,
    stmtCache: new Map<string, any>(),
    capabilities,
    lastVersionCheckAt: Date.now(),
    cachedDataVersion: dataVersion
  };
}

function getState(): SqliteSingletonState {
  if (!globalForSqlite.__cinelibSqliteState) {
    globalForSqlite.__cinelibSqliteState = initSingleton();
  }
  return globalForSqlite.__cinelibSqliteState;
}

export function getDatabase() {
  return getState().db;
}

export function getPreparedStatement(sql: string) {
  const state = getState();
  let stmt = state.stmtCache.get(sql);
  if (!stmt) {
    stmt = state.db.prepare(sql);
    state.stmtCache.set(sql, stmt);
  }
  return stmt;
}

export function getDatabaseCapabilities(): DatabaseCapabilities {
  return getState().capabilities;
}

/**
 * Returns SQLite PRAGMA data_version (throttled to at most once every 2 seconds)
 * so in-memory caches automatically invalidate when an external scraper commits writes.
 */
export function getDatabaseDataVersion(): number {
  const state = getState();
  const now = Date.now();
  if (now - state.lastVersionCheckAt < 2000) {
    return state.cachedDataVersion;
  }

  state.lastVersionCheckAt = now;
  try {
    const stmt = getPreparedStatement('PRAGMA data_version');
    const row = stmt.get();
    if (row && typeof row.data_version === 'number') {
      state.cachedDataVersion = row.data_version;
    }
  } catch {
    // Keep last known data version
  }
  return state.cachedDataVersion;
}
