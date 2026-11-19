<script lang="ts">
  import { onMount } from 'svelte';
  import type { VideoRecord } from '@cinelib/shared';
  import { api } from '$lib/api/client';
  import { historyStore } from '$lib/stores/storage';
  import HeroBanner from '$lib/components/HeroBanner.svelte';
  import VideoCard from '$lib/components/VideoCard.svelte';
  import { TrendingUp, Clock, Film, ArrowRight } from 'lucide-svelte';

  let featuredVideos: VideoRecord[] = $state([]);
  let recentVideos: VideoRecord[] = $state([]);
  let loading = $state(true);

  onMount(async () => {
    historyStore.init();
    try {
      const [featRes, recRes] = await Promise.all([
        api.getFeatured(),
        api.getRecent()
      ]);

      if (featRes.success && featRes.data) {
        featuredVideos = featRes.data;
      }
      if (recRes.success && recRes.data) {
        recentVideos = recRes.data;
      }
    } finally {
      loading = false;
    }
  });
</script>

<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
  {#if loading}
    <div class="animate-pulse space-y-8">
      <div class="h-96 bg-surface rounded-2xl"></div>
      <div class="h-8 bg-surface w-48 rounded"></div>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {#each Array(8) as _}
          <div class="aspect-video bg-surface rounded-xl"></div>
        {/each}
      </div>
    </div>
  {:else}
    <!-- Hero Spotlight Banner -->
    {#if featuredVideos.length > 0}
      <HeroBanner featured={featuredVideos} />
    {/if}

    <!-- Continue Watching (LocalStorage) -->
    {#if $historyStore.length > 0}
      <section class="mb-12">
        <div class="flex items-center justify-between mb-4">
          <div class="flex items-center gap-2">
            <Clock class="w-5 h-5 text-indigo-400" />
            <h2 class="text-xl font-bold text-white tracking-tight">Continue Watching</h2>
          </div>
          <span class="text-xs text-slate-500 font-mono">From your local session</span>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-4">
          {#each $historyStore.slice(0, 8) as video (video.id)}
            <VideoCard {video} />
          {/each}
        </div>
      </section>
    {/if}

    <!-- Recently Added -->
    {#if recentVideos.length > 0}
      <section class="mb-12">
        <div class="flex items-center justify-between mb-4">
          <div class="flex items-center gap-2">
            <TrendingUp class="w-5 h-5 text-indigo-400" />
            <h2 class="text-xl font-bold text-white tracking-tight">Recently Added</h2>
          </div>
          <a
            href="/library"
            class="flex items-center gap-1 text-xs sm:text-sm text-indigo-400 hover:text-indigo-300 font-medium transition-colors"
          >
            <span>View All</span>
            <ArrowRight class="w-4 h-4" />
          </a>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {#each recentVideos as video (video.id)}
            <VideoCard {video} />
          {/each}
        </div>
      </section>
    {/if}

    <!-- Bottom Banner -->
    <div class="glass-panel rounded-2xl p-8 sm:p-12 text-center border border-white/10 relative overflow-hidden my-8">
      <div class="absolute -top-24 -left-24 w-72 h-72 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none"></div>
      <div class="absolute -bottom-24 -right-24 w-72 h-72 bg-purple-600/20 rounded-full blur-3xl pointer-events-none"></div>

      <h3 class="text-2xl sm:text-3xl font-extrabold text-white mb-3">
        Explore 11,000+ Streaming Records
      </h3>
      <p class="text-slate-400 text-sm max-w-xl mx-auto mb-6">
        Powered by Next.js Route Handlers backend and native Node 26 SQLite execution with sub-millisecond queries.
      </p>
      <a
        href="/library"
        class="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold text-sm hover:from-indigo-500 hover:to-purple-500 shadow-glow transition-all hover:scale-105"
      >
        <Film class="w-4 h-4" />
        <span>Browse Complete Library</span>
      </a>
    </div>
  {/if}
</div>
