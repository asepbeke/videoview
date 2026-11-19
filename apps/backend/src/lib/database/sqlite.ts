import fs from 'fs';
import path from 'path';

// Node 22+ built-in SQLite
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require('node:sqlite');

function resolveDatabasePath(): string {
  const envPath = process.env.DATABASE_PATH;
  const candidatePaths = [
    envPath,
    path.resolve(process.cwd(), 'data', 'videos.db'),
    path.resolve(process.cwd(), '..', '..', 'data', 'videos.db'),
    'C:\\Users\\ASUS\\Documents\\agent\\scrap\\videos.db'
  ].filter(Boolean) as string[];

  const found = candidatePaths.find(p => fs.existsSync(p));
  if (!found) {
    throw new Error(
      `[DATABASE FATAL] No SQLite database found in candidate paths: ${candidatePaths.join(', ')}`
    );
  }

  return found;
}

let dbInstance: any = null;

export function getDatabase() {
  if (dbInstance) {
    return dbInstance;
  }

  const dbPath = resolveDatabasePath();
  console.log(`[Next.js SQLite] Initializing connection to: ${dbPath}`);

  try {
    dbInstance = new DatabaseSync(dbPath, { readOnly: false });
    // Performance indexes
    try {
      dbInstance.exec(`
        CREATE INDEX IF NOT EXISTS idx_videos_provider ON videos(provider);
        CREATE INDEX IF NOT EXISTS idx_videos_username ON videos(username);
      `);
    } catch {
      // If read-only filesystem, ignore
    }
  } catch (err: any) {
    console.warn(`[Next.js SQLite] Read-only fallback:`, err.message);
    dbInstance = new DatabaseSync(dbPath, { readOnly: true });
  }

  return dbInstance;
}
