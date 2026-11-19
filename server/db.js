const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Determine database path with priority: env -> local working copy -> original scrap path
const candidatePaths = [
  process.env.DATABASE_PATH,
  path.join(__dirname, '..', 'data', 'videos.db'),
  'C:\\Users\\ASUS\\Documents\\agent\\scrap\\videos.db'
].filter(Boolean);

let dbPath = candidatePaths.find(p => fs.existsSync(p));

if (!dbPath) {
  throw new Error(`Database file not found in any candidate paths: ${candidatePaths.join(', ')}`);
}

console.log(`[DB] Connected to SQLite database at: ${dbPath}`);

// Initialize connection. Use readOnly: false if we want to ensure indices exist on local replica.
let isReadOnly = false;
let db;
try {
  db = new DatabaseSync(dbPath, { readOnly: false });
  // Add performance indices if not present
  try {
    db.exec(`
      CREATE INDEX IF NOT EXISTS idx_videos_provider ON videos(provider);
      CREATE INDEX IF NOT EXISTS idx_videos_username ON videos(username);
    `);
  } catch (idxErr) {
    console.warn('[DB] Notice: Could not create index (possibly read-only db):', idxErr.message);
  }
} catch (e) {
  console.log('[DB] Fallback to read-only mode:', e.message);
  isReadOnly = true;
  db = new DatabaseSync(dbPath, { readOnly: true });
}

/**
 * Format video record to ensure consistent and clean structure
 */
function sanitizeVideo(row) {
  if (!row) return null;
  
  // Format clean display title
  let title = (row.post_title || '').trim();
  if (!title || title.toLowerCase() === 'null') {
    title = (row.link_name || '').trim();
  }
  if (!title || title.toLowerCase() === 'null') {
    title = `Video #${row.id}`;
  }

  // Derive embed URL based on provider
  let embedUrl = null;
  const videoUrl = row.video_url || '';
  const provider = (row.provider || '').toLowerCase();

  if (provider.includes('vidara.to') || provider.includes('vidara.so')) {
    // Convert /v/ID to /e/ID
    embedUrl = videoUrl.replace('/v/', '/e/');
  } else if (provider.includes('playmogo.com')) {
    embedUrl = videoUrl;
  } else if (provider.includes('vidaraa.cc')) {
    embedUrl = videoUrl.replace('/v/', '/e/');
  } else {
    embedUrl = videoUrl;
  }

  return {
    id: row.id,
    postId: row.post_id,
    title: title,
    rawTitle: row.post_title,
    thumbnailUrl: row.image_url,
    videoUrl: row.video_url,
    embedUrl: embedUrl,
    provider: row.provider,
    linkName: row.link_name,
    username: row.username,
    sourcePage: row.source_page,
    createdAt: row.created_at
  };
}

/**
 * Get library-wide statistics
 */
function getStats() {
  const totalStmt = db.prepare('SELECT COUNT(*) as count FROM videos');
  const total = totalStmt.get().count;

  const providerStmt = db.prepare(`
    SELECT provider, COUNT(*) as count 
    FROM videos 
    WHERE provider IS NOT NULL AND provider != '' 
    GROUP BY provider 
    ORDER BY count DESC
  `);
  const providers = providerStmt.all();

  const userStmt = db.prepare(`
    SELECT username, COUNT(*) as count 
    FROM videos 
    WHERE username IS NOT NULL AND username != '' 
    GROUP BY username 
    ORDER BY count DESC 
    LIMIT 15
  `);
  const topUsers = userStmt.all();

  const dateStmt = db.prepare('SELECT MIN(created_at) as earliest, MAX(created_at) as latest FROM videos');
  const dates = dateStmt.get();

  return {
    totalVideos: total,
    providers,
    topUsers,
    dateRange: dates
  };
}

/**
 * Get paginated, filtered, and searched videos
 */
function getVideos({
  page = 1,
  limit = 24,
  search = '',
  provider = '',
  username = '',
  sort = 'newest'
} = {}) {
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 24));
  const offset = (pageNum - 1) * limitNum;

  const whereConditions = [];
  const params = [];

  if (search && search.trim() !== '') {
    const searchTerm = `%${search.trim()}%`;
    whereConditions.push('(post_title LIKE ? OR link_name LIKE ? OR username LIKE ?)');
    params.push(searchTerm, searchTerm, searchTerm);
  }

  if (provider && provider.trim() !== '') {
    whereConditions.push('provider = ?');
    params.push(provider.trim());
  }

  if (username && username.trim() !== '') {
    whereConditions.push('username = ?');
    params.push(username.trim());
  }

  const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

  // Sort direction
  let orderClause = 'ORDER BY id DESC';
  if (sort === 'oldest') {
    orderClause = 'ORDER BY id ASC';
  } else if (sort === 'title_asc') {
    orderClause = 'ORDER BY post_title ASC';
  } else if (sort === 'title_desc') {
    orderClause = 'ORDER BY post_title DESC';
  }

  // Count total matching records
  const countSql = `SELECT COUNT(*) as count FROM videos ${whereClause}`;
  const countStmt = db.prepare(countSql);
  const total = countStmt.get(...params).count;

  // Query records
  const querySql = `
    SELECT id, post_id, username, post_title, image_url, video_url, provider, link_name, source_page, created_at 
    FROM videos 
    ${whereClause} 
    ${orderClause} 
    LIMIT ? OFFSET ?
  `;
  const queryStmt = db.prepare(querySql);
  const rows = queryStmt.all(...params, limitNum, offset);

  return {
    data: rows.map(sanitizeVideo),
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum)
    }
  };
}

/**
 * Get single video by ID + related videos
 */
function getVideoById(id) {
  const stmt = db.prepare('SELECT * FROM videos WHERE id = ?');
  const row = stmt.get(id);
  if (!row) return null;

  const video = sanitizeVideo(row);

  // Fetch related videos (same provider or same username, excluding current id)
  const relatedStmt = db.prepare(`
    SELECT * FROM videos 
    WHERE id != ? AND (username = ? OR provider = ?) 
    ORDER BY id DESC 
    LIMIT 8
  `);
  const relatedRows = relatedStmt.all(id, row.username, row.provider);
  const related = relatedRows.map(sanitizeVideo);

  return {
    video,
    related
  };
}

/**
 * Get featured / trending videos for hero banner and discovery rows
 */
function getFeaturedVideos(limit = 10) {
  const stmt = db.prepare(`
    SELECT * FROM videos 
    WHERE image_url IS NOT NULL 
      AND post_title IS NOT NULL 
      AND LENGTH(post_title) > 5
    ORDER BY id DESC 
    LIMIT ?
  `);
  const rows = stmt.all(limit);
  return rows.map(sanitizeVideo);
}

/**
 * Get category / provider curated rows
 */
function getDiscoverySections() {
  const featured = getFeaturedVideos(6);

  // Vidara section
  const vidaraStmt = db.prepare(`
    SELECT * FROM videos 
    WHERE provider LIKE '%vidara%' 
    ORDER BY id DESC 
    LIMIT 10
  `);
  const vidaraVideos = vidaraStmt.all().map(sanitizeVideo);

  // Playmogo section
  const playmogoStmt = db.prepare(`
    SELECT * FROM videos 
    WHERE provider = 'playmogo.com' 
    ORDER BY id DESC 
    LIMIT 10
  `);
  const playmogoVideos = playmogoStmt.all().map(sanitizeVideo);

  // Recent additions
  const recentStmt = db.prepare(`
    SELECT * FROM videos 
    ORDER BY id DESC 
    LIMIT 10
  `);
  const recentVideos = recentStmt.all().map(sanitizeVideo);

  return {
    hero: featured,
    recent: recentVideos,
    vidara: vidaraVideos,
    playmogo: playmogoVideos
  };
}

module.exports = {
  db,
  dbPath,
  getStats,
  getVideos,
  getVideoById,
  getFeaturedVideos,
  getDiscoverySections
};
