import { writable } from 'svelte/store';
import type { VideoRecord } from '@cinelib/shared';

const FAVORITES_KEY = 'cinelib_s5_favorites';
const HISTORY_KEY = 'cinelib_s5_history';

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

  return {
    subscribe,
    init: () => {
      if (typeof window === 'undefined' || initialized) return;
      initialized = true;
      set(readFromStorage());
    },
    toggle: (video: VideoRecord) => {
      if (typeof window !== 'undefined' && !initialized) {
        initialized = true;
        set(readFromStorage());
      }
      let isFav = false;
      update((list) => {
        const exists = list.some((v) => v.id === video.id);
        isFav = !exists;
        const updated = exists ? list.filter((v) => v.id !== video.id) : [video, ...list];
        if (typeof window !== 'undefined') {
          localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
        }
        return updated;
      });
      return isFav;
    },
    remove: (id: number) => {
      if (typeof window !== 'undefined' && !initialized) {
        initialized = true;
        set(readFromStorage());
      }
      update((list) => {
        const updated = list.filter((v) => v.id !== id);
        if (typeof window !== 'undefined') {
          localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
        }
        return updated;
      });
    },
    clear: () => {
      initialized = true;
      if (typeof window !== 'undefined') {
        localStorage.removeItem(FAVORITES_KEY);
      }
      set([]);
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
