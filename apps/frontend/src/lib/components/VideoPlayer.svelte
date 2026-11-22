<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import type { VideoRecord } from '@cinelib/shared';
  import { 
    ArrowLeft, Maximize2, Bookmark, Share2, 
    ExternalLink, Moon, Sun, Monitor, AlertCircle, RefreshCw, 
    Check, User, Calendar, Sparkles 
  } from 'lucide-svelte';
  import { favoritesStore, historyStore } from '$lib/stores/storage';
  import VideoCard from './VideoCard.svelte';

  let { video, related = [] } = $props<{ video: VideoRecord; related?: VideoRecord[] }>();

  let theaterMode = $state(false);
  let cinemaLights = $state(false);
  let copied = $state(false);
  let playerContainer: HTMLElement | null = $state(null);
  let iframeKey = $state(0);
  let embedError = $state(false);

  let isFav = $derived($favoritesStore.some((v) => v.id === video.id));

  onMount(() => {
    historyStore.add(video);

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
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  function toggleFav() {
    favoritesStore.toggle(video);
  }

  function copyShare() {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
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

  let isDirect = $derived(
    video.videoUrl.endsWith('.mp4') || video.videoUrl.endsWith('.webm') || video.videoUrl.endsWith('.m3u8')
  );
</script>

<div class={`relative min-h-screen transition-colors duration-500 ${cinemaLights ? 'bg-black' : ''}`}>
  <!-- Cinema Lights Dark Overlay -->
  {#if cinemaLights}
    <div
      role="button"
      tabindex="0"
      onclick={() => (cinemaLights = false)}
      onkeydown={(e) => { if (e.key === 'Enter') cinemaLights = false; }}
      class="fixed inset-0 bg-black/90 backdrop-blur-md z-40 cursor-pointer"
      title="Click to turn lights back on"
    ></div>
  {/if}

  <div class={`mx-auto px-4 sm:px-6 transition-all duration-300 ${theaterMode ? 'max-w-[98%]' : 'max-w-6xl'} relative z-40 pt-4 pb-16`}>
    
    <!-- Top Bar -->
    <div class="flex items-center justify-between gap-4 mb-4">
      <a
        href="/library"
        class="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-surface border border-white/10 text-slate-300 hover:text-white hover:bg-white/10 transition-all text-xs sm:text-sm font-medium"
      >
        <ArrowLeft class="w-4 h-4" />
        <span>Back to Library</span>
      </a>

      <div class="flex items-center gap-2">
        <button
          onclick={() => (cinemaLights = !cinemaLights)}
          class={`p-2 rounded-xl border transition-all ${
            cinemaLights ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' : 'bg-surface text-slate-300 border-white/10 hover:text-white hover:bg-white/10'
          }`}
          title="Cinema Lights (Key: L)"
        >
          {#if cinemaLights}
            <Sun class="w-4 h-4" />
          {:else}
            <Moon class="w-4 h-4" />
          {/if}
        </button>

        <button
          onclick={() => (theaterMode = !theaterMode)}
          class={`p-2 rounded-xl border transition-all hidden sm:flex ${
            theaterMode ? 'bg-indigo-600/30 text-indigo-400 border-indigo-500/40' : 'bg-surface text-slate-300 border-white/10 hover:text-white hover:bg-white/10'
          }`}
          title="Theater Mode (Key: T)"
        >
          <Monitor class="w-4 h-4" />
        </button>

        <button
          onclick={toggleFav}
          class={`p-2 rounded-xl border transition-all ${
            isFav ? 'bg-rose-500 text-white border-rose-500 shadow-glow' : 'bg-surface text-slate-300 border-white/10 hover:text-white hover:bg-white/10'
          }`}
          title={isFav ? 'Remove from favorites' : 'Add to favorites'}
        >
          <Bookmark class={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
        </button>

        <button
          onclick={copyShare}
          class="p-2 rounded-xl bg-surface border border-white/10 text-slate-300 hover:text-white hover:bg-white/10 transition-all"
          title="Copy Link"
        >
          {#if copied}
            <Check class="w-4 h-4 text-emerald-400" />
          {:else}
            <Share2 class="w-4 h-4" />
          {/if}
        </button>
      </div>
    </div>

    <!-- Video Stage Container -->
    <div
      bind:this={playerContainer}
      class="relative aspect-video w-full rounded-2xl overflow-hidden bg-black border border-white/10 shadow-2xl group"
    >
      {#if isDirect}
        <video
          src={video.videoUrl}
          controls
          autoplay
          class="w-full h-full object-contain"
        >
          <track kind="captions" />
        </video>
      {:else if video.playback?.streamUrl && !embedError}
        {#key iframeKey}
          <iframe
            src={video.playback.streamUrl}
            title={video.title}
            class="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
            allowfullscreen
            onerror={() => (embedError = true)}
          ></iframe>
        {/key}
      {:else}
        <div class="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-slate-950/90 text-slate-300">
          <AlertCircle class="w-12 h-12 text-amber-400 mb-3" />
          <h3 class="text-lg font-bold text-white mb-2">Embed Restricted by Provider</h3>
          <p class="text-sm text-slate-400 max-w-md mb-6">
            Provider <span class="text-nexify-teal font-semibold">{video.provider}</span> may require viewing on its own domain.
          </p>
          <div class="flex flex-wrap gap-3">
            <a
              href={video.videoUrl}
              target="_blank"
              rel="noopener noreferrer"
              class="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-nexify-teal text-[#091118] font-bold text-sm hover:bg-nexify-hover shadow-teal-glow"
            >
              <ExternalLink class="w-4 h-4" />
              <span>Open on {video.provider}</span>
            </a>
            <button
              onclick={() => { embedError = false; iframeKey++; }}
              class="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 text-white hover:bg-white/20 text-sm font-medium"
            >
              <RefreshCw class="w-4 h-4" />
              <span>Retry</span>
            </button>
          </div>
        </div>
      {/if}

      <button
        onclick={toggleFullscreen}
        class="absolute bottom-4 right-4 p-2 rounded-lg bg-black/60 hover:bg-black/90 text-white backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity z-20"
        title="Fullscreen"
      >
        <Maximize2 class="w-4 h-4" />
      </button>
    </div>

    <!-- Metadata Section -->
    <div class="glass-panel rounded-2xl p-6 mt-6 border border-white/10">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div class="space-y-2">
          <div class="flex flex-wrap items-center gap-2">
            <span class="px-2.5 py-0.5 rounded-md text-[11px] font-bold uppercase border backdrop-blur-md bg-white/5 border-white/10 text-nexify-teal">
              {video.provider}
            </span>
            <span class="text-xs px-2 py-0.5 rounded bg-white/5 font-mono text-slate-400">
              ID: #{video.id}
            </span>
          </div>

          <h1 class="text-xl sm:text-2xl font-bold text-white tracking-tight">
            {video.title}
          </h1>

          <div class="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-400 pt-1">
            <div class="flex items-center gap-1.5">
              <User class="w-3.5 h-3.5 text-nexify-teal" />
              <span>Curator: <strong class="text-slate-200">{video.username || 'Anonymous'}</strong></span>
            </div>
            <span>•</span>
            <div class="flex items-center gap-1.5">
              <Calendar class="w-3.5 h-3.5 text-nexify-teal" />
              <span>Added: {video.createdAt}</span>
            </div>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-3 shrink-0">
          <a
            href={video.videoUrl}
            target="_blank"
            rel="noopener noreferrer"
            class="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 hover:text-white text-xs sm:text-sm font-medium border border-white/5 transition-all"
          >
            <span>Direct Host Link</span>
            <ExternalLink class="w-3.5 h-3.5" />
          </a>
          {#if video.sourcePage}
            <a
              href={video.sourcePage}
              target="_blank"
              rel="noopener noreferrer"
              class="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-slate-200 text-xs sm:text-sm font-medium border border-white/5 transition-all"
            >
              <span>Thread Page</span>
              <ExternalLink class="w-3.5 h-3.5" />
            </a>
          {/if}
        </div>
      </div>
    </div>

    <!-- Related Videos Portrait Gallery Row -->
    {#if related.length > 0}
      <div class="mt-12">
        <div class="flex items-center justify-between mb-4">
          <div class="flex items-center gap-2">
            <Sparkles class="w-4 h-4 text-nexify-teal" />
            <h2 class="text-lg font-bold text-white tracking-tight">Related Releases</h2>
          </div>
          <span class="text-xs text-slate-500 font-mono">From {video.provider} & {video.username}</span>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {#each related as item (item.id)}
            <VideoCard video={item} compact={true} layout="portrait" />
          {/each}
        </div>
      </div>
    {/if}

  </div>
</div>
