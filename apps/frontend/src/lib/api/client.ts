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
  clearFavorites: () => fetchApi<void>('/api/favorites', { method: 'DELETE' })
};
