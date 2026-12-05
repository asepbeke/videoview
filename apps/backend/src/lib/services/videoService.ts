import {
  getDatabaseCapabilities,
  getDatabaseDataVersion,
  getPreparedStatement
} from '../database/sqlite';
import { getApiCache } from '../cache/ttlCache';
import { VideoRecord, classifyPlaybackUrl } from '@cinelib/shared';

function extractPageNumber(sourcePage?: string): number {
  if (!sourcePage) return 0;
  const match = sourcePage.match(/\/page-(\d+)/i);
  return match ? parseInt(match[1], 10) : 0;
}

const FALLBACK_PAGE_NUM_SQL = `CASE WHEN instr(source_page, '/page-') > 0 THEN CAST(substr(source_page, instr(source_page, '/page-') + 6) AS INTEGER) ELSE 0 END`;
const FALLBACK_PAGE_NUM_ALIASED_SQL = `CASE WHEN instr(v.source_page, '/page-') > 0 THEN CAST(substr(v.source_page, instr(v.source_page, '/page-') + 6) AS INTEGER) ELSE 0 END`;

const STATIC_TTL_MS = 60_000;
const DETAIL_TTL_MS = 30_000;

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
    pageNumber: typeof row.page_num === 'number' ? row.page_num : extractPageNumber(row.source_page),
    createdAt: row.created_at || '',
    playback
  };
}

function getOrderColumn(aliased: boolean): string {
  const { hasPageNumColumn } = getDatabaseCapabilities();
  if (hasPageNumColumn) {
    return aliased ? 'v.page_num' : 'page_num';
  }
  return aliased ? FALLBACK_PAGE_NUM_ALIASED_SQL : FALLBACK_PAGE_NUM_SQL;
}

function buildOrderSql(sort: string, aliased: boolean): string {
  const prefix = aliased ? 'v.' : '';
  const pageCol = getOrderColumn(aliased);

  if (sort === 'page_asc') {
    return `ORDER BY ${pageCol} ASC, ${prefix}id DESC`;
  } else if (sort === 'newest') {
    return `ORDER BY ${prefix}id DESC`;
  } else if (sort === 'oldest') {
    return `ORDER BY ${prefix}id ASC`;
  } else if (sort === 'title_asc') {
    return `ORDER BY ${prefix}post_title ASC`;
  } else if (sort === 'title_desc') {
    return `ORDER BY ${prefix}post_title DESC`;
  }
  return `ORDER BY ${pageCol} DESC, ${prefix}id DESC`;
}

function queryVideosWithLike({
  page,
  limit,
  offset,
  trimmedSearch,
  trimmedSource,
  sort
}: {
  page: number;
  limit: number;
  offset: number;
  trimmedSearch: string;
  trimmedSource: string;
  sort: string;
}) {
  const whereClauses: string[] = [];
  const params: any[] = [];

  if (trimmedSearch !== '') {
    const term = `%${trimmedSearch}%`;
    whereClauses.push('(post_title LIKE ? OR username LIKE ? OR link_name LIKE ?)');
    params.push(term, term, term);
  }

  if (trimmedSource !== '') {
    whereClauses.push('provider = ?');
    params.push(trimmedSource);
  }

  const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';
  const orderSql = buildOrderSql(sort, false);

  const countStmt = getPreparedStatement(`SELECT count(*) as count FROM videos ${whereSql}`);
  const total = countStmt.get(...params).count;

  const dataStmt = getPreparedStatement(`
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
}

export const videoService = {
  getHealth() {
    const countStmt = getPreparedStatement('SELECT count(*) as count FROM videos');
    const res = countStmt.get();
    const caps = getDatabaseCapabilities();
    return {
      status: 'healthy',
      database: 'connected',
      totalRecords: res.count,
      engine: 'SQLite 3 (node:sqlite native)',
      journalMode: caps.journalMode,
      fts5Enabled: caps.hasFts5Table,
      pageNumIndexed: caps.hasPageNumColumn,
      timestamp: new Date().toISOString(),
      version: '2.0.0'
    };
  },

  getVideos({
    page = 1,
    limit = 24,
    search = '',
    source = '',
    sort = 'page_desc'
  }: {
    page?: number;
    limit?: number;
    search?: string;
    source?: string;
    sort?: string;
  }) {
    const offset = (page - 1) * limit;
    const trimmedSearch = (search || '').trim();
    const trimmedSource = (source || '').trim();
    const { hasFts5Table } = getDatabaseCapabilities();

    // Use FTS5 trigram index for substring queries >= 3 chars; fall back to LIKE otherwise
    if (hasFts5Table && trimmedSearch.length >= 3) {
      try {
        const ftsQuery = `"${trimmedSearch.replace(/"/g, '""')}"`;
        const whereClauses: string[] = ['videos_fts MATCH ?'];
        const params: any[] = [ftsQuery];

        if (trimmedSource !== '') {
          whereClauses.push('v.provider = ?');
          params.push(trimmedSource);
        }

        const whereSql = `WHERE ${whereClauses.join(' AND ')}`;
        const orderSql = buildOrderSql(sort, true);

        const countStmt = getPreparedStatement(`
          SELECT count(*) as count
          FROM videos v
          JOIN videos_fts f ON f.rowid = v.id
          ${whereSql}
        `);
        const total = countStmt.get(...params).count;

        const dataStmt = getPreparedStatement(`
          SELECT v.*
          FROM videos v
          JOIN videos_fts f ON f.rowid = v.id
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
      } catch (err) {
        console.warn('[Search] FTS5 query failed, falling back to LIKE:', err);
      }
    }

    return queryVideosWithLike({
      page,
      limit,
      offset,
      trimmedSearch,
      trimmedSource,
      sort
    });
  },

  getVideoById(id: number): VideoRecord | null {
    const cache = getApiCache();
    const dataVersion = getDatabaseDataVersion();
    const cacheKey = `video:${id}`;
    const cached = cache.get<VideoRecord | null>(cacheKey, dataVersion);
    if (cached !== undefined) {
      return cached;
    }

    const stmt = getPreparedStatement('SELECT * FROM videos WHERE id = ?');
    const row = stmt.get(id);
    const result = row ? sanitizeRow(row) : null;
    cache.set(cacheKey, result, DETAIL_TTL_MS, dataVersion);
    return result;
  },

  getRelatedVideos(id: number, limit = 8, preloadedTarget?: VideoRecord | null): VideoRecord[] {
    const target = preloadedTarget !== undefined ? preloadedTarget : this.getVideoById(id);
    if (!target) return [];

    const cache = getApiCache();
    const dataVersion = getDatabaseDataVersion();
    const cacheKey = `related:${id}:${limit}`;
    const cached = cache.get<VideoRecord[]>(cacheKey, dataVersion);
    if (cached !== undefined) {
      return cached;
    }

    const stmt = getPreparedStatement(`
      SELECT * FROM videos
      WHERE id != ? AND (username = ? OR provider = ?)
      ORDER BY id DESC
      LIMIT ?
    `);
    const rows = stmt.all(id, target.username, target.provider, limit);
    const result = rows.map(sanitizeRow);
    cache.set(cacheKey, result, DETAIL_TTL_MS, dataVersion);
    return result;
  },

  getFeatured(limit = 6): VideoRecord[] {
    const cache = getApiCache();
    const dataVersion = getDatabaseDataVersion();
    const cacheKey = `featured:${limit}`;
    const cached = cache.get<VideoRecord[]>(cacheKey, dataVersion);
    if (cached !== undefined) {
      return cached;
    }

    const pageCol = getOrderColumn(false);
    const stmt = getPreparedStatement(`
      SELECT * FROM videos
      WHERE image_url IS NOT NULL AND post_title IS NOT NULL AND length(post_title) > 6
      ORDER BY ${pageCol} DESC, id DESC
      LIMIT ?
    `);
    const rows = stmt.all(limit);
    const result = rows.map(sanitizeRow);
    cache.set(cacheKey, result, STATIC_TTL_MS, dataVersion);
    return result;
  },

  getRecent(limit = 12): VideoRecord[] {
    const cache = getApiCache();
    const dataVersion = getDatabaseDataVersion();
    const cacheKey = `recent:${limit}`;
    const cached = cache.get<VideoRecord[]>(cacheKey, dataVersion);
    if (cached !== undefined) {
      return cached;
    }

    const pageCol = getOrderColumn(false);
    const stmt = getPreparedStatement(`
      SELECT * FROM videos
      ORDER BY ${pageCol} DESC, id DESC
      LIMIT ?
    `);
    const rows = stmt.all(limit);
    const result = rows.map(sanitizeRow);
    cache.set(cacheKey, result, STATIC_TTL_MS, dataVersion);
    return result;
  },

  getSources() {
    const cache = getApiCache();
    const dataVersion = getDatabaseDataVersion();
    const cacheKey = 'sources';
    const cached = cache.get<any[]>(cacheKey, dataVersion);
    if (cached !== undefined) {
      return cached;
    }

    const stmt = getPreparedStatement(`
      SELECT provider as source, count(*) as count
      FROM videos
      WHERE provider IS NOT NULL AND provider != ''
      GROUP BY provider
      ORDER BY count DESC
    `);
    const result = stmt.all();
    cache.set(cacheKey, result, STATIC_TTL_MS, dataVersion);
    return result;
  },

  getCategories() {
    const cache = getApiCache();
    const dataVersion = getDatabaseDataVersion();
    const cacheKey = 'categories';
    const cached = cache.get<any[]>(cacheKey, dataVersion);
    if (cached !== undefined) {
      return cached;
    }

    const stmt = getPreparedStatement(`
      SELECT username as name, count(*) as videoCount
      FROM videos
      WHERE username IS NOT NULL AND username != ''
      GROUP BY username
      ORDER BY videoCount DESC
      LIMIT 20
    `);
    const result = stmt.all();
    cache.set(cacheKey, result, STATIC_TTL_MS, dataVersion);
    return result;
  }
};
