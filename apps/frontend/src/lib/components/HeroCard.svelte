<script lang="ts">
  import type { VideoRecord } from '@cinelib/shared';
  import { Play, Bookmark, User } from 'lucide-svelte';
  import { favoritesStore } from '$lib/stores/storage';

  let { video }: { video?: VideoRecord } = $props();

  let isFav = $derived(video ? $favoritesStore.some((v) => v.id === video.id) : false);

  function toggleFav() {
    if (video) favoritesStore.toggle(video);
  }

  let heroImage = $derived(
    video?.thumbnailUrl ||
      'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=1200&q=80'
  );
  let heroTitle = $derived(video?.title || 'Featured Collection');
  let heroProvider = $derived(video?.provider || 'Nexify');
  let heroCurator = $derived(video?.username || 'Featured Curator');
</script>

<div class="relative w-full min-h-[300px] sm:h-[360px] rounded-3xl overflow-hidden bg-[#111923] border border-white/[0.08] shadow-card-soft">
  <!-- Background Image with Dark Cinematic Vignette -->
  <div class="absolute inset-0">
    <img
      src={heroImage}
      alt={heroTitle}
      decoding="async"
      class="w-full h-full object-cover object-center brightness-90 contrast-105"
    />
    <div class="absolute inset-0 bg-gradient-to-r from-[#090e15] via-[#090e15]/85 to-transparent w-[85%] sm:w-[75%]"></div>
    <div class="absolute inset-0 bg-gradient-to-t from-[#090e15] via-transparent to-black/30"></div>
  </div>

  <!-- Content Layer -->
  <div class="relative z-10 h-full min-h-[300px] sm:min-h-0 p-5 sm:p-8 flex flex-col justify-between max-w-xl">
    <!-- Top Tags -->
    <div class="flex flex-wrap items-center justify-between gap-2 w-full">
      <div class="flex items-center gap-2">
        <span class="px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wide bg-black/50 text-indigo-300 border border-indigo-400/25 backdrop-blur-md whitespace-nowrap">
          {heroProvider}
        </span>
        {#if video?.pageNumber && video.pageNumber > 0}
          <span class="px-3 py-1 rounded-full text-[11px] font-mono font-medium bg-black/50 text-slate-200 border border-white/10 backdrop-blur-md whitespace-nowrap">
            Page {video.pageNumber}
          </span>
        {/if}
      </div>

      <span class="px-3 py-1 rounded-full text-[11px] font-medium bg-black/50 text-slate-300 border border-white/10 backdrop-blur-md whitespace-nowrap">
        Featured Spotlight
      </span>
    </div>

    <!-- Title & Metadata -->
    <div class="space-y-2.5 my-auto py-4">
      <h1 class="text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight line-clamp-2">
        {heroTitle}
      </h1>
      <p class="text-xs sm:text-sm text-slate-300 flex items-center gap-2">
        <User class="w-3.5 h-3.5 text-indigo-400 shrink-0" />
        <span class="truncate">Curated by <strong class="text-white font-semibold">{heroCurator}</strong></span>
        {#if video?.id}
          <span class="text-slate-500">•</span>
          <span class="font-mono text-xs text-slate-400">#{video.id}</span>
        {/if}
      </p>
    </div>

    <!-- Bottom Actions: Play Primary CTA + Watchlist Secondary -->
    <div class="flex flex-wrap items-center gap-3 pt-1">
      <a
        href={video ? `/watch/${video.id}` : '/library'}
        target={video ? 'nexify_player' : undefined}
        class="inline-flex items-center justify-center gap-2 px-6 py-2.5 sm:py-3 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-all shadow-accent-glow whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
      >
        <Play class="w-4 h-4 fill-current" />
        <span>Play Now</span>
      </a>

      <button
        type="button"
        onclick={toggleFav}
        aria-pressed={isFav}
        class={`inline-flex items-center justify-center gap-2 px-5 py-2.5 sm:py-3 rounded-full text-sm font-medium border backdrop-blur-md transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
          isFav
            ? 'bg-indigo-500/20 text-indigo-300 border-indigo-400/40'
            : 'bg-white/10 text-slate-200 border-white/15 hover:bg-white/15 hover:text-white'
        }`}
      >
        <Bookmark class={`w-4 h-4 ${isFav ? 'text-indigo-400 fill-current' : 'text-slate-300'}`} />
        <span>{isFav ? 'In Watchlist' : 'Watchlist'}</span>
      </button>
    </div>
  </div>
</div>
