import { get, writable } from 'svelte/store';
import type { VideoRecord } from '@cinelib/shared';
import { api, type PlaybackSessionItem, type WatchStatus } from '$lib/api/client';
import { toastStore } from '$lib/stores/storage';

const TABS_STORAGE_KEY = 'cinelib_s5_playback_tabs';

export interface PlaybackTabsState {
  tabs: PlaybackSessionItem[];
  activeSessionId: string | null;
  lastClosedTab: PlaybackSessionItem | null;
  recentlyAddedSessionId: string | null;
  restored: boolean;
}

function readLocalState(): Partial<PlaybackTabsState> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(TABS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeLocalState(state: PlaybackTabsState) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(
      TABS_STORAGE_KEY,
      JSON.stringify({
        tabs: state.tabs,
        activeSessionId: state.activeSessionId,
        lastClosedTab: state.lastClosedTab
      })
    );
  } catch {}
}

function generateSessionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `sess_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

function createPlaybackTabsStore() {
  const initialLocal = readLocalState();
  const initialState: PlaybackTabsState = {
    tabs: Array.isArray(initialLocal.tabs)
      ? initialLocal.tabs.map((t) => ({ ...t, status: 'paused' as WatchStatus }))
      : [],
    activeSessionId: initialLocal.activeSessionId || null,
    lastClosedTab: initialLocal.lastClosedTab || null,
    recentlyAddedSessionId: null,
    restored: false
  };

  const store = writable<PlaybackTabsState>(initialState);
  let restorePromise: Promise<void> | null = null;

  return {
    subscribe: store.subscribe,

    restore: async () => {
      if (get(store).restored) return;
      if (restorePromise) return restorePromise;

      restorePromise = (async () => {
        const res = await api.restorePlaybackSessions();
        if (res.success && Array.isArray(res.data)) {
          store.update((s) => {
            const active =
              res.data!.find((t) => t.isActive)?.sessionId ||
              (s.activeSessionId && res.data!.some((t) => t.sessionId === s.activeSessionId)
                ? s.activeSessionId
                : res.data![0]?.sessionId || null);
            const next: PlaybackTabsState = {
              ...s,
              tabs: res.data!,
              activeSessionId: active,
              restored: true
            };
            writeLocalState(next);
            return next;
          });
        } else {
          store.update((s) => ({ ...s, restored: true }));
        }
      })();

      return restorePromise;
    },

    openVideoTab: async (video: VideoRecord, initialTime = 0): Promise<string> => {
      const current = get(store);
      const existing = current.tabs.find((t) => t.videoId === video.id);
      if (existing) {
        if (current.activeSessionId !== existing.sessionId) {
          await playbackTabsStore.switchTab(existing.sessionId);
        }
        return existing.sessionId;
      }

      const sessionId = generateSessionId();
      const now = new Date().toISOString();
      const prevActiveId = current.activeSessionId;

      const newTab: PlaybackSessionItem = {
        id: Date.now(),
        sessionId,
        videoId: video.id,
        currentTime: initialTime,
        duration: 0,
        status: 'paused',
        isActive: true,
        isClosed: false,
        lastWatchedAt: now,
        createdAt: now,
        updatedAt: now,
        video
      };

      store.update((s) => {
        const updatedTabs = s.tabs.map((t) =>
          t.sessionId === prevActiveId ? { ...t, isActive: false, status: 'paused' as WatchStatus } : t
        );
        const next: PlaybackTabsState = {
          ...s,
          tabs: [...updatedTabs, newTab],
          activeSessionId: sessionId,
          recentlyAddedSessionId: sessionId
        };
        writeLocalState(next);
        return next;
      });

      setTimeout(() => {
        store.update((s) =>
          s.recentlyAddedSessionId === sessionId ? { ...s, recentlyAddedSessionId: null } : s
        );
      }, 1800);

      if (prevActiveId) {
        api.updatePlaybackSession(prevActiveId, { status: 'paused', isActive: false }).catch(() => {});
      }
      api
        .createPlaybackSession({
          sessionId,
          videoId: video.id,
          currentTime: initialTime,
          duration: 0,
          status: 'paused',
          isActive: true
        })
        .catch(() => {});

      return sessionId;
    },

    switchTab: async (sessionId: string) => {
      const current = get(store);
      if (current.activeSessionId === sessionId) return;
      const prevActiveId = current.activeSessionId;

      store.update((s) => {
        const next: PlaybackTabsState = {
          ...s,
          tabs: s.tabs.map((t) => {
            if (t.sessionId === prevActiveId) {
              return { ...t, isActive: false, status: 'paused' as WatchStatus };
            }
            if (t.sessionId === sessionId) {
              return { ...t, isActive: true };
            }
            return t;
          }),
          activeSessionId: sessionId
        };
        writeLocalState(next);
        return next;
      });

      if (prevActiveId) {
        api.updatePlaybackSession(prevActiveId, { status: 'paused', isActive: false }).catch(() => {});
      }
      api.updatePlaybackSession(sessionId, { isActive: true }).catch(() => {});
    },

    updateTabProgress: (
      sessionId: string,
      currentTime: number,
      duration: number,
      status: WatchStatus,
      keepalive = false
    ) => {
      store.update((s) => {
        const next: PlaybackTabsState = {
          ...s,
          tabs: s.tabs.map((t) =>
            t.sessionId === sessionId
              ? {
                  ...t,
                  currentTime,
                  duration: duration > 0 ? duration : t.duration,
                  status,
                  lastWatchedAt: new Date().toISOString()
                }
              : t
          )
        };
        writeLocalState(next);
        return next;
      });

      api
        .updatePlaybackSession(
          sessionId,
          { currentTime, duration, status },
          keepalive
        )
        .catch(() => {});
    },

    closeTab: async (sessionId: string): Promise<PlaybackSessionItem | null> => {
      let nextActiveTab: PlaybackSessionItem | null = null;
      store.update((s) => {
        const idx = s.tabs.findIndex((t) => t.sessionId === sessionId);
        if (idx === -1) return s;

        const closing = s.tabs[idx];
        const remaining = s.tabs.filter((t) => t.sessionId !== sessionId);
        let nextActiveId = s.activeSessionId;

        if (s.activeSessionId === sessionId) {
          const fallback = remaining[idx] || remaining[idx - 1] || null;
          nextActiveId = fallback ? fallback.sessionId : null;
          nextActiveTab = fallback;
        } else {
          nextActiveTab = remaining.find((t) => t.sessionId === s.activeSessionId) || null;
        }

        const next: PlaybackTabsState = {
          ...s,
          tabs: remaining.map((t) => ({
            ...t,
            isActive: t.sessionId === nextActiveId
          })),
          activeSessionId: nextActiveId,
          lastClosedTab: closing
        };
        writeLocalState(next);
        return next;
      });

      api.closePlaybackSession(sessionId).catch(() => {});
      if (nextActiveTab) {
        api
          .updatePlaybackSession((nextActiveTab as PlaybackSessionItem).sessionId, {
            isActive: true
          })
          .catch(() => {});
      }
      return nextActiveTab;
    },

    reopenLastClosed: async (): Promise<PlaybackSessionItem | null> => {
      const closed = get(store).lastClosedTab;
      if (!closed) return null;
      store.update((s) => {
        const next = { ...s, lastClosedTab: null };
        writeLocalState(next);
        return next;
      });
      await playbackTabsStore.openVideoTab(closed.video, closed.currentTime);
      return closed;
    }
  };
}

export const playbackTabsStore = createPlaybackTabsStore();

export const PLAYER_CHANNEL_NAME = 'nexify_player_channel';

/**
 * Checks via BroadcastChannel if an existing /watch/* browser tab is already open.
 * If yes, sends the video to that tab so it joins the left Video Tabs list without opening a new browser tab.
 * If no player tab responds within 80ms, opens /watch/{videoId} in a named 'nexify_player' browser tab.
 */
export function openInPlayerTab(video: VideoRecord, initialTime = 0): void {
  if (typeof window === 'undefined') return;
  const targetUrl =
    initialTime > 2 ? `/watch/${video.id}?t=${Math.floor(initialTime)}` : `/watch/${video.id}`;

  if (typeof BroadcastChannel === 'undefined') {
    window.open(targetUrl, 'nexify_player');
    return;
  }

  const ch = new BroadcastChannel(PLAYER_CHANNEL_NAME);
  let pongReceived = false;
  let ackReceived = false;

  const pingTimer = setTimeout(() => {
    if (!pongReceived) {
      ch.close();
      window.open(targetUrl, 'nexify_player');
      toastStore.show(`Opened "${video.title}" in Player tab`, 'success');
    }
  }, 120);

  let ackTimer: ReturnType<typeof setTimeout> | null = null;

  ch.onmessage = (ev) => {
    if (ev.data?.type === 'PONG' && !pongReceived) {
      pongReceived = true;
      clearTimeout(pingTimer);
      const plainVideo = JSON.parse(JSON.stringify(video)) as VideoRecord;
      ch.postMessage({ type: 'OPEN_VIDEO', video: plainVideo, initialTime });

      ackTimer = setTimeout(() => {
        if (!ackReceived) {
          ch.close();
          toastStore.show(`Failed to add "${video.title}" — opening tab directly`, 'error');
          window.open(targetUrl, 'nexify_player');
        }
      }, 500);
    } else if (ev.data?.type === 'OPEN_VIDEO_ACK' && !ackReceived) {
      ackReceived = true;
      if (ackTimer) clearTimeout(ackTimer);
      ch.close();
      if (ev.data.ok) {
        toastStore.show(`Added "${video.title}" to Video Tabs`, 'success');
      } else {
        toastStore.show(ev.data.error || `Failed to add "${video.title}"`, 'error');
      }
      try {
        window.open('', 'nexify_player')?.focus();
      } catch {}
    }
  };

  ch.postMessage({ type: 'PING' });
}
