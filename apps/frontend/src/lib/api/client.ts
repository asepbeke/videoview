import type { VideoRecord, ApiResponse, PaginationMeta } from '@cinelib/shared';

const API_BASE = typeof window !== 'undefined' ? '' : (process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000');

export async function fetchApi<T>(endpoint: string, options?: RequestInit): Promise<ApiResponse<T>> {
  try {
    const url = `${API_BASE}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
    const res = await fetch(url, options);
    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      throw new Error(errJson.error || `HTTP error ${res.status}`);
    }
    return await res.json();
  } catch (error: any) {
    console.error(`API Fetch Error [${endpoint}]:`, error);
    return {
      success: false,
      error: error.message || 'Network request failed'
    };
  }
}

export interface AdblockRulesResponse {
  version: string;
  updatedAt: string;
  verifiedCount: number;
  candidateCount: number;
  verifiedDomains: string[];
  candidateDomains: string[];
  protectedVideoDomains: string[];
  referrerPolicy: string;
  source: string;
}

export type WatchStatus = 'playing' | 'paused' | 'completed';

export interface WatchHistoryEntry {
  id: number;
  videoId: number;
  currentTime: number;
  duration: number;
  progress: number;
  status: WatchStatus;
  lastWatchedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface ContinueWatchingItem extends WatchHistoryEntry {
  video: VideoRecord;
}

export interface PlaybackSessionItem {
  id: number;
  sessionId: string;
  videoId: number;
  currentTime: number;
  duration: number;
  status: WatchStatus;
  isActive: boolean;
  isClosed: boolean;
  lastWatchedAt: string;
  createdAt: string;
  updatedAt: string;
  video: VideoRecord;
}

export const api = {
  getHealth: () => fetchApi<any>('/api/health'),
  getFeatured: () => fetchApi<VideoRecord[]>('/api/videos/featured'),
  getRecent: () => fetchApi<VideoRecord[]>('/api/videos/recent'),
  getSources: () => fetchApi<{ source: string; count: number }[]>('/api/sources'),
  getCategories: () => fetchApi<{ name: string; videoCount: number }[]>('/api/categories'),
  getVideoById: (id: number | string) => fetchApi<{ video: VideoRecord; related: VideoRecord[] }>(`/api/videos/${id}`),
  getVideos: (params: { page?: number; limit?: number; search?: string; source?: string; sort?: string }) => {
    const sp = new URLSearchParams();
    if (params.page) sp.set('page', String(params.page));
    if (params.limit) sp.set('limit', String(params.limit));
    if (params.search) sp.set('search', params.search);
    if (params.source) sp.set('source', params.source);
    if (params.sort) sp.set('sort', params.sort);
    return fetchApi<VideoRecord[]>(`/api/videos?${sp.toString()}`);
  },
  getFavorites: (params: { page?: number; limit?: number; search?: string; sort?: string } = {}) => {
    const sp = new URLSearchParams();
    if (params.page) sp.set('page', String(params.page));
    if (params.limit) sp.set('limit', String(params.limit));
    if (params.search) sp.set('search', params.search);
    if (params.sort) sp.set('sort', params.sort);
    const qs = sp.toString();
    return fetchApi<VideoRecord[]>(`/api/favorites${qs ? `?${qs}` : ''}`);
  },
  getFavoriteStatus: (videoId: number | string) =>
    fetchApi<{ videoId: number; isFavorite: boolean; createdAt?: string }>(`/api/favorites/${videoId}`),
  addFavorite: (videoId: number | string) =>
    fetchApi<{ videoId: number; isFavorite: boolean; createdAt: string; video: VideoRecord }>(
      `/api/favorites/${videoId}`,
      { method: 'POST' }
    ),
  removeFavorite: (videoId: number | string) =>
    fetchApi<{ videoId: number; isFavorite: boolean }>(`/api/favorites/${videoId}`, {
      method: 'DELETE'
    }),
  clearFavorites: () => fetchApi<void>('/api/favorites', { method: 'DELETE' }),
  getAdblockRules: () => fetchApi<AdblockRulesResponse>('/api/playback/adblock-rules'),
  refreshAdblockRules: () =>
    fetchApi<AdblockRulesResponse>('/api/playback/adblock-rules/refresh', { method: 'POST' }),
  getWatchHistory: (params: { page?: number; limit?: number; includeCompleted?: boolean } = {}) => {
    const sp = new URLSearchParams();
    if (params.page) sp.set('page', String(params.page));
    if (params.limit) sp.set('limit', String(params.limit));
    if (params.includeCompleted) sp.set('includeCompleted', 'true');
    const qs = sp.toString();
    return fetchApi<ContinueWatchingItem[]>(`/api/watch-history${qs ? `?${qs}` : ''}`);
  },
  getWatchHistoryByVideo: (videoId: number | string) =>
    fetchApi<WatchHistoryEntry | null>(`/api/watch-history/${videoId}`),
  upsertWatchHistory: (
    payload: {
      videoId: number;
      currentTime: number;
      duration: number;
      progress?: number;
      status: WatchStatus;
    },
    keepalive = false
  ) =>
    fetchApi<WatchHistoryEntry>('/api/watch-history', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive
    }),
  deleteWatchHistory: (videoId: number | string) =>
    fetchApi<{ videoId: number }>(`/api/watch-history/${videoId}`, { method: 'DELETE' }),
  getPlaybackSessions: () => fetchApi<PlaybackSessionItem[]>('/api/playback/sessions'),
  createPlaybackSession: (payload: {
    sessionId: string;
    videoId: number;
    currentTime: number;
    duration: number;
    status?: WatchStatus;
    isActive?: boolean;
  }) =>
    fetchApi<PlaybackSessionItem[]>('/api/playback/sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }),
  updatePlaybackSession: (
    sessionId: string,
    payload: {
      currentTime?: number;
      duration?: number;
      status?: WatchStatus;
      isActive?: boolean;
    },
    keepalive = false
  ) =>
    fetchApi<{ sessionId: string }>(`/api/playback/sessions/${encodeURIComponent(sessionId)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive
    }),
  closePlaybackSession: (sessionId: string) =>
    fetchApi<{ sessionId: string; isClosed: boolean }>(
      `/api/playback/sessions/${encodeURIComponent(sessionId)}`,
      { method: 'DELETE' }
    ),
  restorePlaybackSessions: () =>
    fetchApi<PlaybackSessionItem[]>('/api/playback/sessions/restore', { method: 'POST' })
};

export function sendWatchHistoryBeacon(payload: {
  videoId: number;
  currentTime: number;
  duration: number;
  progress?: number;
  status: WatchStatus;
}) {
  if (typeof window === 'undefined') return;
  const body = JSON.stringify(payload);
  if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
    const blob = new Blob([body], { type: 'application/json' });
    if (navigator.sendBeacon('/api/watch-history', blob)) return;
  }
  fetch('/api/watch-history', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    keepalive: true
  }).catch(() => {});
}
