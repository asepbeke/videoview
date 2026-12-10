<script lang="ts">
  import { page } from '$app/stores';
  import { onMount } from 'svelte';
  import type { VideoRecord } from '@cinelib/shared';
  import {
    ArrowLeft, Maximize2, Bookmark, Share2,
    ExternalLink, Moon, Sun, Monitor, AlertCircle, RefreshCw,
    Check, User, Calendar, RotateCcw, Play, Volume2, VolumeX
  } from 'lucide-svelte';
  import { api, sendWatchHistoryBeacon, type WatchStatus } from '$lib/api/client';
  import { favoritesStore, historyStore, watchHistoryStore } from '$lib/stores/storage';
  import { playbackTabsStore } from '$lib/stores/playbackTabs';

  let {
    video,
    related = [],
    sessionId,
    isActiveTab = true,
    initialSessionTime = 0,
    restoredPaused = false
  }: {
    video: VideoRecord;
    related?: VideoRecord[];
    sessionId?: string;
    isActiveTab?: boolean;
    initialSessionTime?: number;
    restoredPaused?: boolean;
  } = $props();

  let theaterMode = $state(false);
  let cinemaLights = $state(false);
  let copied = $state(false);
  let playerContainer: HTMLElement | null = $state(null);
  let videoEl: HTMLVideoElement | null = $state(null);
  let iframeEl: HTMLIFrameElement | null = $state(null);
  let iframeKey = $state(0);
  let embedError = $state(false);

  // Smart playback persistence & auto-resume state
  let savedPosition = $state(0);
  let savedDuration = $state(0);
  let resumePromptVisible = $state(false);
  let hasAppliedInitialResume = false;
  let lastSavedAtMs = 0;
  let lastKnownTime = 0;
  let lastKnownDuration = 0;
  let currentStatus: WatchStatus = 'paused';
  let isSeeking = false;

  const SAVE_THROTTLE_MS = 5000;

  let isFav = $derived($favoritesStore.some((v) => v.id === video.id));

  function formatTime(sec: number): string {
    if (!Number.isFinite(sec) || sec <= 0) return '0:00';
    const totalSec = Math.floor(sec);
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    if (hrs > 0) {
      return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${mins}:${String(secs).padStart(2, '0')}`;
  }

  function persistPlayback(status: WatchStatus, useBeacon = false, force = false) {
    const now = Date.now();
    if (!force && now - lastSavedAtMs < SAVE_THROTTLE_MS) return;
    lastSavedAtMs = now;

    const cur = videoEl ? videoEl.currentTime || 0 : lastKnownTime;
    const dur = videoEl && Number.isFinite(videoEl.duration) ? videoEl.duration : lastKnownDuration;
    lastKnownTime = cur;
    lastKnownDuration = dur;
    currentStatus = status;

    const progress = dur > 0 ? Math.min(100, Math.max(0, (cur / dur) * 100)) : 0;
    watchHistoryStore.upsertLocal(video, cur, dur, progress, status);
    if (sessionId) {
      playbackTabsStore.updateTabProgress(sessionId, cur, dur, status, useBeacon);
    }

    const payload = {
      videoId: video.id,
      currentTime: cur,
      duration: dur,
      progress,
      status
    };

    if (useBeacon) {
      sendWatchHistoryBeacon(payload);
    } else {
      api.upsertWatchHistory(payload).catch(() => {});
    }
  }

  function applyResumePosition(targetSec: number) {
    if (!videoEl || !Number.isFinite(videoEl.duration) || videoEl.duration <= 0) return;
    if (targetSec > 0 && targetSec < videoEl.duration - 2) {
      videoEl.currentTime = targetSec;
      lastKnownTime = targetSec;
    }
  }

  function handleLoadedMetadata() {
    if (!videoEl) return;
    lastKnownDuration = Number.isFinite(videoEl.duration) ? videoEl.duration : 0;
    if (hasAppliedInitialResume) return;

    if (savedPosition > 2 && lastKnownDuration > 0 && savedPosition < lastKnownDuration - 2) {
      hasAppliedInitialResume = true;
      applyResumePosition(savedPosition);
      resumePromptVisible = true;
    }
  }

  function handleStartOver() {
    resumePromptVisible = false;
    savedPosition = 0;
    if (videoEl) {
      videoEl.currentTime = 0;
      lastKnownTime = 0;
      videoEl.play().catch(() => {});
    }
    persistPlayback('playing', false, true);
  }

  function handleResumeNow() {
    resumePromptVisible = false;
    if (videoEl && savedPosition > 0) {
      applyResumePosition(savedPosition);
      videoEl.play().catch(() => {});
    }
  }

  onMount(() => {
    historyStore.add(video);
    hasAppliedInitialResume = false;
    savedPosition = 0;
    savedDuration = 0;
    resumePromptVisible = false;

    const tParam = Number($page.url.searchParams.get('t') || 0);
    if (Number.isFinite(tParam) && tParam > 2) {
      savedPosition = tParam;
    } else if (initialSessionTime > 2) {
      savedPosition = initialSessionTime;
    }

    const localSaved = watchHistoryStore.getLocalByVideo(video.id);
    if (savedPosition <= 2 && localSaved && localSaved.status !== 'completed' && localSaved.currentTime > 2) {
      savedPosition = localSaved.currentTime;
      savedDuration = localSaved.duration;
    }

    api.getWatchHistoryByVideo(video.id).then((res) => {
      if (res.success && res.data && res.data.status !== 'completed' && res.data.currentTime > 2) {
        savedPosition = res.data.currentTime;
        savedDuration = res.data.duration;
        if (videoEl && videoEl.readyState >= 1 && !hasAppliedInitialResume) {
          handleLoadedMetadata();
        } else if (!isDirect) {
          resumePromptVisible = true;
          if (!restoredPaused) {
            persistPlayback('playing', false, true);
          }
        }
      } else if (!isDirect && !restoredPaused) {
        persistPlayback('playing', false, true);
      }
    });

    function onVisibilityChange() {
      if (document.visibilityState === 'hidden') {
        if (isDirect) {
          persistPlayback('paused', true, true);
        } else {
          persistPlayback(currentPlaybackStatus === 'completed' ? 'completed' : currentPlaybackStatus, true, true);
        }
      }
    }

    function onWindowBlur() {
      if (!isActiveTab || isDirect || !iframeEl) return;
      setTimeout(() => {
        if (document.activeElement === iframeEl && currentPlaybackStatus !== 'playing') {
          persistPlayback('playing', false, true);
        }
      }, 0);
    }

    function onPageHide() {
      persistPlayback(currentPlaybackStatus === 'completed' ? 'completed' : currentPlaybackStatus, true, true);
    }

    function onKeyDown(e: KeyboardEvent) {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;
      if (e.key === 't' || e.key === 'T') theaterMode = !theaterMode;
      if (e.key === 'l' || e.key === 'L') cinemaLights = !cinemaLights;
      if (e.key === 'Escape') {
        cinemaLights = false;
        theaterMode = false;
      }
    }

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('blur', onWindowBlur);
    window.addEventListener('pagehide', onPageHide);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      persistPlayback(currentStatus === 'completed' ? 'completed' : currentStatus, true, true);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('blur', onWindowBlur);
      window.removeEventListener('pagehide', onPageHide);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  });

  function toggleFav() {
    favoritesStore.toggle(video);
  }

  function copyShare() {
    if (typeof window !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
      copied = true;
      setTimeout(() => (copied = false), 2000);
    }
  }

  function toggleFullscreen() {
    if (!playerContainer) return;
    if (!document.fullscreenElement) {
      playerContainer.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }

  function reloadPlayer() {
    embedError = false;
    if (isDirect && videoEl) {
      const pos = videoEl.currentTime;
      hasAppliedInitialResume = false;
      if (pos > 2) savedPosition = pos;
      videoEl.load();
    } else {
      iframeKey += 1;
    }
  }

  // Keep background tab playback state intact when switching tabs (do not force-pause)

  let isDirect = $derived(
    video.videoUrl.endsWith('.mp4') || video.videoUrl.endsWith('.webm') || video.videoUrl.endsWith('.m3u8')
  );

  let currentPlaybackStatus = $derived(
    $playbackTabsStore.tabs.find((t) => t.sessionId === sessionId)?.status ??
      (restoredPaused ? 'paused' : 'playing')
  );

  function togglePlaybackStatus() {
    const nextStatus: WatchStatus = currentPlaybackStatus === 'playing' ? 'paused' : 'playing';
    if (isDirect && videoEl) {
      if (nextStatus === 'paused') {
        videoEl.pause();
      } else {
        videoEl.play().catch(() => {});
      }
    }
    persistPlayback(nextStatus, false, true);
  }
</script>

<div class={`relative min-h-screen transition-colors duration-500 ${cinemaLights ? 'bg-black' : ''}`}>
  {#if cinemaLights}
    <div
      role="button"
      tabindex="0"
      aria-label="Turn cinema lights back on"
      onclick={() => (cinemaLights = false)}
      onkeydown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          cinemaLights = false;
        }
      }}
      class="fixed inset-0 bg-black/90 backdrop-blur-md z-40 cursor-pointer"
    ></div>
  {/if}

  <div class={`mx-auto transition-all duration-300 ${theaterMode ? 'max-w-[98%]' : 'max-w-6xl'} relative z-40 pt-2 pb-16`}>
    <!-- Top Controls -->
    <div class="flex items-center justify-between gap-4 mb-4">
      <div class="flex items-center gap-2.5">
        <a
          href="/library"
          class="flex items-center gap-2 px-4 py-2 rounded-full glass-pill text-slate-200 transition-all text-xs sm:text-sm font-medium"
        >
          <ArrowLeft class="w-4 h-4" />
          <span>Back to Gallery</span>
        </a>

        <button
          type="button"
          onclick={togglePlaybackStatus}
          title="Klik untuk ubah status Playing / Paused"
          class={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold backdrop-blur-md transition-all ${
            currentPlaybackStatus === 'playing'
              ? 'bg-emerald-500/25 border border-emerald-300/60 text-emerald-100 shadow-[0_0_18px_rgba(16,185,129,0.3)]'
              : 'bg-amber-500/20 border border-amber-300/45 text-amber-100'
          }`}
        >
          {#if currentPlaybackStatus === 'playing'}
            <Volume2 class="w-3.5 h-3.5 text-emerald-200 animate-pulse" />
            <span>Playing</span>
          {:else}
            <VolumeX class="w-3.5 h-3.5" />
            <span>Paused</span>
          {/if}
        </button>
      </div>

      <div class="flex items-center gap-2">
        <button
          type="button"
          onclick={reloadPlayer}
          title="Reload video player"
          aria-label="Reload video"
          class="p-2.5 rounded-full glass-pill text-slate-200 transition-all"
        >
          <RefreshCw class="w-4 h-4" />
        </button>

        <button
          type="button"
          onclick={() => (cinemaLights = !cinemaLights)}
          aria-label={cinemaLights ? 'Turn lights on' : 'Dim lights (L)'}
          aria-pressed={cinemaLights}
          class={`p-2.5 rounded-full transition-all ${
            cinemaLights
              ? 'glass-pill-primary text-white'
              : 'glass-pill text-slate-200'
          }`}
        >
          {#if cinemaLights}
            <Sun class="w-4 h-4" />
          {:else}
            <Moon class="w-4 h-4" />
          {/if}
        </button>

        <button
          type="button"
          onclick={() => (theaterMode = !theaterMode)}
          aria-label="Toggle theater mode (T)"
          aria-pressed={theaterMode}
          class={`p-2.5 rounded-full transition-all hidden sm:flex ${
            theaterMode
              ? 'glass-pill-primary text-white'
              : 'glass-pill text-slate-200'
          }`}
        >
          <Monitor class="w-4 h-4" />
        </button>

        <button
          type="button"
          onclick={toggleFav}
          aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
          aria-pressed={isFav}
          class={`p-2.5 rounded-full transition-all ${
            isFav
              ? 'bg-rose-500 text-white border border-rose-400/50 shadow-[0_0_16px_rgba(244,63,94,0.45)]'
              : 'glass-pill text-slate-200'
          }`}
        >
          <Bookmark class={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
        </button>

        <button
          type="button"
          onclick={copyShare}
          aria-label={copied ? 'Link copied' : 'Copy video link'}
          class="p-2.5 rounded-full glass-pill text-slate-200 transition-all"
        >
          {#if copied}
            <Check class="w-4 h-4 text-emerald-400" />
          {:else}
            <Share2 class="w-4 h-4" />
          {/if}
        </button>
      </div>
    </div>

    <!-- Resume Indicator Banner -->
    {#if resumePromptVisible && savedPosition > 2}
      <div class="mb-3 px-4 py-2.5 rounded-[22px] glass-panel border-violet-400/30 flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2 text-xs sm:text-sm text-indigo-100">
          <Play class="w-4 h-4 text-violet-400 fill-current shrink-0" />
          <span>
            Resume from <strong class="font-mono text-white">{formatTime(savedPosition)}</strong>
            {#if savedDuration > 0}
              <span class="text-slate-400 font-mono"> / {formatTime(savedDuration)}</span>
            {/if}
          </span>
        </div>
        <div class="flex items-center gap-2">
          {#if isDirect}
            <button
              type="button"
              onclick={handleResumeNow}
              class="px-3.5 py-1.5 rounded-full glass-pill-primary text-white text-xs font-semibold transition-all"
            >
              Resume
            </button>
            <button
              type="button"
              onclick={handleStartOver}
              class="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full glass-pill text-slate-200 text-xs font-medium transition-all"
            >
              <RotateCcw class="w-3 h-3" />
              <span>Start from Beginning</span>
            </button>
          {/if}
        </div>
      </div>
    {/if}

    <!-- Video Stage -->
    <div
      bind:this={playerContainer}
      class="relative aspect-video w-full rounded-[28px] overflow-hidden bg-black border border-white/15 shadow-2xl group"
    >
      {#if isDirect}
        <video
          bind:this={videoEl}
          src={video.videoUrl}
          controls
          autoplay={!restoredPaused}
          onloadedmetadata={handleLoadedMetadata}
          onplay={() => persistPlayback('playing', false, true)}
          onpause={() => persistPlayback('paused', false, true)}
          onseeking={() => (isSeeking = true)}
          onseeked={() => {
            isSeeking = false;
            persistPlayback(videoEl?.paused ? 'paused' : 'playing', false, true);
          }}
          ontimeupdate={() => {
            if (!isSeeking && videoEl && !videoEl.paused) {
              persistPlayback('playing', false, false);
            }
          }}
          onended={() => persistPlayback('completed', false, true)}
          class="w-full h-full object-contain"
        >
          <track kind="captions" />
        </video>
      {:else if video.playback?.streamUrl && !embedError}
        {#key iframeKey}
          <iframe
            bind:this={iframeEl}
            src={video.playback.streamUrl}
            title={video.title}
            class="w-full h-full border-0"
            referrerpolicy="no-referrer"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
            allowfullscreen
            onerror={() => (embedError = true)}
          ></iframe>
        {/key}
      {:else}
        <div class="absolute inset-0 flex flex-col items-center justify-center p-6 text-center glass-deep text-slate-200">
          <AlertCircle class="w-12 h-12 text-amber-400 mb-3" />
          <h3 class="text-lg font-bold text-white mb-2">Embed Restricted by Provider</h3>
          <p class="text-sm text-slate-400 max-w-md mb-6">
            Provider <span class="text-indigo-400 font-semibold">{video.provider}</span> may require viewing on its own domain.
          </p>
          <div class="flex flex-wrap justify-center gap-3">
            <a
              href={video.videoUrl}
              target="_blank"
              rel="noopener noreferrer"
              class="flex items-center gap-2 px-5 py-2.5 rounded-full glass-pill-primary text-white font-semibold text-sm"
            >
              <ExternalLink class="w-4 h-4" />
              <span>Open on {video.provider}</span>
            </a>
            <button
              type="button"
              onclick={() => {
                embedError = false;
                iframeKey++;
              }}
              class="flex items-center gap-2 px-5 py-2.5 rounded-full glass-pill text-white text-sm font-medium"
            >
              <RefreshCw class="w-4 h-4" />
              <span>Retry</span>
            </button>
          </div>
        </div>
      {/if}

      <button
        type="button"
        onclick={toggleFullscreen}
        aria-label="Toggle fullscreen"
        class="absolute bottom-4 right-4 p-2.5 rounded-full glass-pill text-white opacity-0 group-hover:opacity-100 transition-opacity z-20"
      >
        <Maximize2 class="w-4 h-4" />
      </button>
    </div>

    <!-- Metadata -->
    <div class="glass-panel rounded-[28px] p-5 sm:p-6 mt-6">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div class="space-y-2">
          <div class="flex flex-wrap items-center gap-2">
            <span class="px-3 py-0.5 rounded-full text-[11px] font-bold uppercase glass-pill text-white">
              {video.provider}
            </span>
            <span class="text-xs px-2.5 py-0.5 rounded-full glass-pill font-mono text-white/90">
              ID: #{video.id}
            </span>
            {#if video.pageNumber && video.pageNumber > 0}
              <span class="text-xs px-2.5 py-0.5 rounded-full glass-pill font-mono text-white/90">
                Page {video.pageNumber}
              </span>
            {/if}
          </div>

          <h1 class="text-xl sm:text-2xl font-bold text-white tracking-tight">
            {video.title}
          </h1>

          <div class="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-white/80 pt-1">
            <div class="flex items-center gap-1.5">
              <User class="w-3.5 h-3.5 text-cyan-300" />
              <span>Curator: <strong class="text-white">{video.username || 'Anonymous'}</strong></span>
            </div>
            <span>•</span>
            <div class="flex items-center gap-1.5">
              <Calendar class="w-3.5 h-3.5 text-cyan-300" />
              <span>Added: {video.createdAt}</span>
            </div>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-3 shrink-0">
          <a
            href={video.videoUrl}
            target="_blank"
            rel="noopener noreferrer"
            class="flex items-center gap-2 px-5 py-2.5 rounded-full glass-pill text-white text-xs sm:text-sm font-semibold transition-all"
          >
            <span>Open Source</span>
            <ExternalLink class="w-3.5 h-3.5" />
          </a>
          {#if video.sourcePage}
            <a
              href={video.sourcePage}
              target="_blank"
              rel="noopener noreferrer"
              class="flex items-center gap-2 px-5 py-2.5 rounded-full glass-pill text-slate-200 hover:text-white text-xs sm:text-sm font-medium transition-all"
            >
              <span>Thread Page</span>
              <ExternalLink class="w-3.5 h-3.5" />
            </a>
          {/if}
        </div>
      </div>
    </div>
  </div>
</div>
