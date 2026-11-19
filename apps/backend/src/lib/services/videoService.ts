import { getDatabase } from '../database/sqlite';
import { VideoRecord, classifyPlaybackUrl } from '@cinelib/shared';

function sanitizeRow(row: any): VideoRecord {
  if (!row) return null as any;

  let title = (row.post_title || '').trim();
  if (!title || title.toLowerCase() === 'null') {
    title = (row.link_name || '').trim();
  }
  if (!title || title.toLowerCase() === 'null') {
    title = `Video #${row.id}`;
  }

  const playback = classifyPlaybackUrl(row.video_url || '', row.provider || '');

  return {
    id: row.id,
    postId: row.post_id || '',
    title,
    rawTitle: row.post_title,
    thumbnailUrl: row.image_url || '',
    videoUrl: row.video_url || '',
    provider: row.provider || 'unknown',
    linkName: row.link_name,
    username: row.username || 'Anonymous',
    sourcePage: row.source_page,
    createdAt: row.created_at || '',
    playback
  };
}

export const videoService = {
  getHealth() {
    const db = getDatabase();
    const countStmt = db.prepare('SELECT count(*) as count FROM videos');
    const res = countStmt.get();
    return {
      status: 'healthy',
      database: 'connected',
      totalRecords: res.count,
      engine: 'SQLite 3 (node:sqlite native)',
      timestamp: new Date().toISOString(),
      version: '2.0.0'
    };
  },

  getVideos({
    page = 1,
    limit = 24,
    search = '',
    source = '',
    sort = 'newest'
  }: {
    page?: number;
    limit?: number;
    search?: string;
    source?: string;
    sort?: string;
  }) {
    const db = getDatabase();
    const offset = (page - 1) * limit;

    const whereClauses: string[] = [];
    const params: any[] = [];

    if (search && search.trim() !== '') {
      const term = `%${search.trim()}%`;
      whereClauses.push('(post_title LIKE ? OR username LIKE ? OR link_name LIKE ?)');
      params.push(term, term, term);
    }

    if (source && source.trim() !== '') {
      whereClauses.push('provider = ?');
      params.push(source.trim());
    }

    const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    let orderSql = 'ORDER BY id DESC';
    if (sort === 'oldest') {
      orderSql = 'ORDER BY id ASC';
    } else if (sort === 'title_asc') {
      orderSql = 'ORDER BY post_title ASC';
    } else if (sort === 'title_desc') {
      orderSql = 'ORDER BY post_title DESC';
    }

    // Count
    const countStmt = db.prepare(`SELECT count(*) as count FROM videos ${whereSql}`);
    const total = countStmt.get(...params).count;

    // Data
    const dataStmt = db.prepare(`
      SELECT * FROM videos
      ${whereSql}
      ${orderSql}
      LIMIT ? OFFSET ?
    `);
    const rows = dataStmt.all(...params, limit, offset);

    return {
      data: rows.map(sanitizeRow),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  },

  getVideoById(id: number) {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM videos WHERE id = ?');
    const row = stmt.get(id);
    if (!row) return null;
    return sanitizeRow(row);
  },

  getRelatedVideos(id: number, limit = 8) {
    const db = getDatabase();
    const target = this.getVideoById(id);
    if (!target) return [];

    const stmt = db.prepare(`
      SELECT * FROM videos
      WHERE id != ? AND (username = ? OR provider = ?)
      ORDER BY id DESC
      LIMIT ?
    `);
    const rows = stmt.all(id, target.username, target.provider, limit);
    return rows.map(sanitizeRow);
  },

  getFeatured(limit = 6) {
    const db = getDatabase();
    const stmt = db.prepare(`
      SELECT * FROM videos
      WHERE image_url IS NOT NULL AND post_title IS NOT NULL AND length(post_title) > 6
      ORDER BY id DESC
      LIMIT ?
    `);
    const rows = stmt.all(limit);
    return rows.map(sanitizeRow);
  },

  getRecent(limit = 12) {
    const db = getDatabase();
    const stmt = db.prepare(`
      SELECT * FROM videos
      ORDER BY id DESC
      LIMIT ?
    `);
    const rows = stmt.all(limit);
    return rows.map(sanitizeRow);
  },

  getSources() {
    const db = getDatabase();
    const stmt = db.prepare(`
      SELECT provider as source, count(*) as count
      FROM videos
      WHERE provider IS NOT NULL AND provider != ''
      GROUP BY provider
      ORDER BY count DESC
    `);
    return stmt.all();
  },

  getCategories() {
    // Group by curators / sources
    const db = getDatabase();
    const stmt = db.prepare(`
      SELECT username as name, count(*) as videoCount
      FROM videos
      WHERE username IS NOT NULL AND username != ''
      GROUP BY username
      ORDER BY videoCount DESC
      LIMIT 20
    `);
    return stmt.all();
  }
};
