import { writable } from 'svelte/store';
import type { VideoRecord } from '@cinelib/shared';

const FAVORITES_KEY = 'cinelib_s5_favorites';
const HISTORY_KEY = 'cinelib_s5_history';

function createFavoritesStore() {
  const { subscribe, set, update } = writable<VideoRecord[]>([]);

  return {
    subscribe,
    init: () => {
      if (typeof window === 'undefined') return;
      try {
        const raw = localStorage.getItem(FAVORITES_KEY);
        set(raw ? JSON.parse(raw) : []);
      } catch (e) {
        set([]);
      }
    },
    toggle: (video: VideoRecord) => {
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
    clear: () => {
      if (typeof window !== 'undefined') {
        localStorage.removeItem(FAVORITES_KEY);
      }
      set([]);
    }
  };
}

function createHistoryStore() {
  const { subscribe, set, update } = writable<(VideoRecord & { watchedAt?: string })[]>([]);

  return {
    subscribe,
    init: () => {
      if (typeof window === 'undefined') return;
      try {
        const raw = localStorage.getItem(HISTORY_KEY);
        set(raw ? JSON.parse(raw) : []);
      } catch (e) {
        set([]);
      }
    },
    add: (video: VideoRecord) => {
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
      update((list) => {
        const updated = list.filter((v) => v.id !== id);
        if (typeof window !== 'undefined') {
          localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
        }
        return updated;
      });
    },
    clear: () => {
      if (typeof window !== 'undefined') {
        localStorage.removeItem(HISTORY_KEY);
      }
      set([]);
    }
  };
}

export const favoritesStore = createFavoritesStore();
export const historyStore = createHistoryStore();
