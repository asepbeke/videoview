<script lang="ts">
  import { page } from '$app/stores';
  import { goto } from '$app/navigation';
  import { onMount } from 'svelte';
  import type { VideoRecord } from '@cinelib/shared';
  import { api, type PlaybackSessionItem } from '$lib/api/client';
  import { playbackTabsStore, PLAYER_CHANNEL_NAME } from '$lib/stores/playbackTabs';
  import { toastStore } from '$lib/stores/storage';
  import PlayerTabBar from '$lib/components/PlayerTabBar.svelte';
  import VideoPlayer from '$lib/components/VideoPlayer.svelte';
  import { AlertCircle, LayoutGrid, RotateCcw, PlayCircle, PanelLeftOpen } from 'lucide-svelte';

  let relatedByVideo = $state<Record<number, VideoRecord[]>>({});
  let visitedSessionIds = $state<Record<string, boolean>>({});
  let reloadNonceBySession = $state<Record<string, number>>({});
  let loading = $state(true);
  let errorMsg = $state('');
  let restoredSessionIds = $state<Record<string, boolean>>({});
  let showTabList = $state(true);

  onMount(() => {
    if (typeof window !== 'undefined') {
      window.name = 'nexify_player';
    }

    playbackTabsStore.restore().then(() => {
      const restoredMap: Record<string, boolean> = {};
      for (const t of $playbackTabsStore.tabs) {
        restoredMap[t.sessionId] = true;
      }
      restoredSessionIds = restoredMap;
      const active = $playbackTabsStore.activeSessionId;
      if (active) {
        visitedSessionIds = { ...visitedSessionIds, [active]: true };
      }
    });

    if (typeof BroadcastChannel === 'undefined') return;
    const ch = new BroadcastChannel(PLAYER_CHANNEL_NAME);
    ch.onmessage = async (ev) => {
      if (ev.data?.type === 'PING') {
        ch.postMessage({ type: 'PONG' });
      } else if (ev.data?.type === 'OPEN_VIDEO' && ev.data.video) {
        try {
          const vid: VideoRecord = ev.data.video;
          const t = Number(ev.data.initialTime || 0);
          const sessId = await playbackTabsStore.openVideoTab(vid, Number.isFinite(t) ? t : 0);
          visitedSessionIds = { ...visitedSessionIds, [sessId]: true };
          if (String(vid.id) !== $page.params.id) {
            goto(`/watch/${vid.id}`, { replaceState: true, noScroll: true });
          }
          ch.postMessage({ type: 'OPEN_VIDEO_ACK', ok: true, sessionId: sessId });
          toastStore.show(`Added "${vid.title}" to Video Tabs`, 'success');
        } catch (err: any) {
          ch.postMessage({ type: 'OPEN_VIDEO_ACK', ok: false, error: err?.message || 'Failed' });
          toastStore.show('Failed to add video to tab list', 'error');
        }
      }
    };
    return () => ch.close();
  });

  $effect(() => {
    const id = $page.params.id;
    if (!id) return;

    let cancelled = false;
    loading = true;
    errorMsg = '';

    api
      .getVideoById(id)
      .then(async (res) => {
        if (cancelled) return;
        if (res.success && res.data) {
          const vid = res.data.video;
          relatedByVideo = { ...relatedByVideo, [vid.id]: res.data.related || [] };
          await playbackTabsStore.restore();
          const tParam = Number($page.url.searchParams.get('t') || 0);
          const sessId = await playbackTabsStore.openVideoTab(vid, Number.isFinite(tParam) ? tParam : 0);
          visitedSessionIds = { ...visitedSessionIds, [sessId]: true };
        } else {
          errorMsg = res.error || 'Video not found';
        }
      })
      .catch((e: any) => {
        if (cancelled) return;
        errorMsg = e?.message || 'Failed to load video';
      })
      .finally(() => {
        if (!cancelled) loading = false;
      });

    return () => {
      cancelled = true;
    };
  });

  function handleSelectTab(tab: PlaybackSessionItem) {
    visitedSessionIds = { ...visitedSessionIds, [tab.sessionId]: true };
    if (restoredSessionIds[tab.sessionId]) {
      const next = { ...restoredSessionIds };
      delete next[tab.sessionId];
      restoredSessionIds = next;
    }
    playbackTabsStore.switchTab(tab.sessionId);
    if (String(tab.videoId) !== $page.params.id) {
      goto(`/watch/${tab.videoId}`, { replaceState: true, noScroll: true });
    }
  }

  async function handleCloseTab(sessionId: string) {
    const nextTab = await playbackTabsStore.closeTab(sessionId);
    if (nextTab) {
      visitedSessionIds = { ...visitedSessionIds, [nextTab.sessionId]: true };
      if (String(nextTab.videoId) !== $page.params.id) {
        goto(`/watch/${nextTab.videoId}`, { replaceState: true, noScroll: true });
      }
    }
  }

  function handleReloadTab(sessionId: string) {
    reloadNonceBySession = {
      ...reloadNonceBySession,
      [sessionId]: (reloadNonceBySession[sessionId] || 0) + 1
    };
    visitedSessionIds = { ...visitedSessionIds, [sessionId]: true };
    toastStore.show('Reloading video...', 'info');
  }

  function handleToggleTabStatus(tab: PlaybackSessionItem) {
    const nextStatus = tab.status === 'playing' ? 'paused' : 'playing';
    playbackTabsStore.updateTabProgress(tab.sessionId, tab.currentTime, tab.duration, nextStatus, false);
  }

  async function handleReopenClosed() {
    const reopened = await playbackTabsStore.reopenLastClosed();
    if (reopened) {
      const activeId = $playbackTabsStore.activeSessionId;
      if (activeId) {
        visitedSessionIds = { ...visitedSessionIds, [activeId]: true };
      }
      if (String(reopened.videoId) !== $page.params.id) {
        goto(`/watch/${reopened.videoId}`, { replaceState: true, noScroll: true });
      }
    }
  }
</script>

<div class="flex flex-col lg:flex-row items-start gap-4 w-full max-w-[1600px] mx-auto">
  <!-- Left Collapsible Video Tab List -->
  {#if $playbackTabsStore.tabs.length > 0 && showTabList}
    <PlayerTabBar
      tabs={$playbackTabsStore.tabs}
      activeSessionId={$playbackTabsStore.activeSessionId}
      lastClosedTab={$playbackTabsStore.lastClosedTab}
      recentlyAddedSessionId={$playbackTabsStore.recentlyAddedSessionId}
      onSelectTab={handleSelectTab}
      onCloseTab={handleCloseTab}
      onReloadTab={handleReloadTab}
      onToggleTabStatus={handleToggleTabStatus}
      onReopenClosed={handleReopenClosed}
      onHide={() => (showTabList = false)}
    />
  {/if}

  <!-- Main Player Area -->
  <div class="flex-1 min-w-0 w-full">
    {#if $playbackTabsStore.tabs.length > 0 && !showTabList}
      <div class="mb-3">
        <button
          type="button"
          onclick={() => (showTabList = true)}
          class="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-pill text-xs font-semibold text-slate-200 transition-all"
        >
          <PanelLeftOpen class="w-4 h-4 text-violet-400" />
          <span>Show Video Tabs ({$playbackTabsStore.tabs.length})</span>
        </button>
      </div>
    {/if}

    {#if loading && $playbackTabsStore.tabs.length === 0}
      <div class="max-w-6xl mx-auto py-4 animate-pulse">
        <div class="aspect-video glass-panel rounded-[28px] w-full mb-6"></div>
        <div class="h-8 glass-panel rounded-full w-2/3 mb-4"></div>
        <div class="h-4 glass-panel rounded-full w-1/3"></div>
      </div>
    {:else if $playbackTabsStore.tabs.length > 0}
      {#each $playbackTabsStore.tabs as tab (tab.sessionId)}
        {@const isActive = tab.sessionId === $playbackTabsStore.activeSessionId}
        {#if visitedSessionIds[tab.sessionId] || isActive}
          <div class={isActive ? 'block' : 'hidden'}>
            {#key reloadNonceBySession[tab.sessionId] || 0}
              <VideoPlayer
                video={tab.video}
                related={relatedByVideo[tab.videoId] || []}
                sessionId={tab.sessionId}
                isActiveTab={isActive}
                initialSessionTime={tab.currentTime}
                restoredPaused={Boolean(restoredSessionIds[tab.sessionId])}
              />
            {/key}
          </div>
        {/if}
      {/each}
    {:else if errorMsg}
      <div class="max-w-md mx-auto my-24 p-8 glass-panel rounded-[32px] text-center">
        <AlertCircle class="w-12 h-12 text-rose-400 mx-auto mb-3" />
        <h2 class="text-xl font-bold text-white mb-2">Video Unavailable</h2>
        <p class="text-sm text-slate-400 mb-6">{errorMsg}</p>
        <a
          href="/library"
          class="inline-block px-6 py-2.5 rounded-full glass-pill-primary text-white text-sm font-semibold transition-all"
        >
          Return to Gallery
        </a>
      </div>
    {:else}
      <div class="max-w-lg mx-auto my-20 p-10 glass-panel rounded-[32px] text-center">
        <PlayCircle class="w-12 h-12 text-slate-500 mx-auto mb-3" />
        <h2 class="text-xl font-bold text-white mb-2">All Video Tabs Closed</h2>
        <p class="text-sm text-slate-400 mb-6">
          Open a video from the Gallery or reopen your last closed tab.
        </p>
        <div class="flex flex-wrap items-center justify-center gap-3">
          {#if $playbackTabsStore.lastClosedTab}
            <button
              type="button"
              onclick={handleReopenClosed}
              class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full glass-pill text-slate-200 text-sm font-medium transition-all"
            >
              <RotateCcw class="w-4 h-4" />
              <span>Reopen Last Tab</span>
            </button>
          {/if}
          <a
            href="/library"
            class="inline-flex items-center gap-2 px-6 py-2.5 rounded-full glass-pill-primary text-white text-sm font-semibold transition-all"
          >
            <LayoutGrid class="w-4 h-4" />
            <span>Browse Gallery</span>
          </a>
        </div>
      </div>
    {/if}
  </div>
</div>
