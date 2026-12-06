import { writable } from 'svelte/store';
import type { VideoRecord } from '@cinelib/shared';
import { api } from '$lib/api/client';

const FAVORITES_KEY = 'cinelib_s5_favorites';
const HISTORY_KEY = 'cinelib_s5_history';

export interface ToastMessage {
  id: number;
  text: string;
  kind: 'success' | 'info' | 'error';
}

function createToastStore() {
  const { subscribe, set } = writable<ToastMessage | null>(null);
  let timer: ReturnType<typeof setTimeout> | null = null;

  return {
    subscribe,
    show: (text: string, kind: ToastMessage['kind'] = 'success') => {
      if (timer) clearTimeout(timer);
      set({ id: Date.now(), text, kind });
      timer = setTimeout(() => set(null), 2400);
    }
  };
}

export const toastStore = createToastStore();

function createFavoritesStore() {
  const { subscribe, set, update } = writable<VideoRecord[]>([]);
  let initialized = false;

  function readFromStorage(): VideoRecord[] {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(FAVORITES_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function writeToStorage(list: VideoRecord[]) {
    if (typeof window !== 'undefined') {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(list));
    }
  }

  return {
    subscribe,
    init: async () => {
      if (typeof window === 'undefined' || initialized) return;
      initialized = true;
      set(readFromStorage());

      const res = await api.getFavorites({ page: 1, limit: 100, sort: 'newest' });
      if (res.success && Array.isArray(res.data)) {
        set(res.data);
        writeToStorage(res.data);
      }
    },
    refresh: async () => {
      const res = await api.getFavorites({ page: 1, limit: 100, sort: 'newest' });
      if (res.success && Array.isArray(res.data)) {
        set(res.data);
        writeToStorage(res.data);
      }
    },
    toggle: async (video: VideoRecord): Promise<boolean> => {
      if (typeof window !== 'undefined' && !initialized) {
        initialized = true;
        set(readFromStorage());
      }

      let wasFav = false;
      let previousList: VideoRecord[] = [];
      update((list) => {
        previousList = list;
        wasFav = list.some((v) => v.id === video.id);
        const optimistic = wasFav
          ? list.filter((v) => v.id !== video.id)
          : [{ ...video, favoritedAt: new Date().toISOString() }, ...list];
        writeToStorage(optimistic);
        return optimistic;
      });

      const res = wasFav ? await api.removeFavorite(video.id) : await api.addFavorite(video.id);
      if (res.success) {
        if (!wasFav && res.data && 'video' in res.data && res.data.video) {
          const savedVideo = res.data.video as VideoRecord;
          update((list) => {
            const next = list.map((v) => (v.id === video.id ? savedVideo : v));
            writeToStorage(next);
            return next;
          });
        }
        toastStore.show(
          wasFav ? 'Removed from Favorites' : 'Added to Favorites',
          wasFav ? 'info' : 'success'
        );
        return !wasFav;
      }

      // Rollback on API error
      set(previousList);
      writeToStorage(previousList);
      toastStore.show(res.error || 'Failed to update favorite', 'error');
      return wasFav;
    },
    remove: async (id: number) => {
      let previousList: VideoRecord[] = [];
      update((list) => {
        previousList = list;
        const updated = list.filter((v) => v.id !== id);
        writeToStorage(updated);
        return updated;
      });
      const res = await api.removeFavorite(id);
      if (res.success) {
        toastStore.show('Removed from Favorites', 'info');
      } else {
        set(previousList);
        writeToStorage(previousList);
        toastStore.show(res.error || 'Failed to remove favorite', 'error');
      }
    },
    clear: async () => {
      let previousList: VideoRecord[] = [];
      update((list) => {
        previousList = list;
        writeToStorage([]);
        return [];
      });
      const res = await api.clearFavorites();
      if (res.success) {
        toastStore.show('All favorites cleared', 'info');
      } else {
        set(previousList);
        writeToStorage(previousList);
        toastStore.show(res.error || 'Failed to clear favorites', 'error');
      }
    }
  };
}

function createHistoryStore() {
  const { subscribe, set, update } = writable<(VideoRecord & { watchedAt?: string })[]>([]);
  let initialized = false;

  function readFromStorage(): (VideoRecord & { watchedAt?: string })[] {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  return {
    subscribe,
    init: () => {
      if (typeof window === 'undefined' || initialized) return;
      initialized = true;
      set(readFromStorage());
    },
    add: (video: VideoRecord) => {
      if (typeof window !== 'undefined' && !initialized) {
        initialized = true;
        set(readFromStorage());
      }
      update((list) => {
        const filtered = list.filter((v) => v.id !== video.id);
        const updated = [{ ...video, watchedAt: new Date().toISOString() }, ...filtered].slice(0, 50);
        if (typeof window !== 'undefined') {
          localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
        }
        return updated;
      });
    },
    remove: (id: number) => {
      if (typeof window !== 'undefined' && !initialized) {
        initialized = true;
        set(readFromStorage());
      }
      update((list) => {
        const updated = list.filter((v) => v.id !== id);
        if (typeof window !== 'undefined') {
          localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
        }
        return updated;
      });
    },
    clear: () => {
      initialized = true;
      if (typeof window !== 'undefined') {
        localStorage.removeItem(HISTORY_KEY);
      }
      set([]);
    }
  };
}

export const favoritesStore = createFavoritesStore();
export const historyStore = createHistoryStore();
