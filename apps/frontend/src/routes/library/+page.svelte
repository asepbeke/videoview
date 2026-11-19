<script lang="ts">
  import { onMount } from 'svelte';
  import { page as sveltePage } from '$app/stores';
  import type { VideoRecord } from '@cinelib/shared';
  import { api } from '$lib/api/client';
  import FilterBar from '$lib/components/FilterBar.svelte';
  import VideoCard from '$lib/components/VideoCard.svelte';
  import Pagination from '$lib/components/Pagination.svelte';
  import { Film, AlertCircle, RefreshCw } from 'lucide-svelte';

  let videos: VideoRecord[] = $state([]);
  let loading = $state(true);
  let currentPage = $state(1);
  let totalPages = $state(1);
  let totalVideos = $state(0);

  let search = $state('');
  let selectedSource = $state('');
  let sort = $state('newest');
  let sources: { source: string; count: number }[] = $state([]);

  let debounceTimer: any = null;

  onMount(async () => {
    // Read URL search params
    const q = $sveltePage.url.searchParams.get('search') || '';
    const src = $sveltePage.url.searchParams.get('source') || '';
    if (q) search = q;
    if (src) selectedSource = src;

    // Load sources
    const srcRes = await api.getSources();
    if (srcRes.success && srcRes.data) {
      sources = srcRes.data;
    }

    loadVideos();
  });

  $effect(() => {
    // Watch for filter changes and trigger load
    const _s = search;
    const _src = selectedSource;
    const _sort = sort;
    const _p = currentPage;

    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      loadVideos();
    }, 200);
  });

  async function loadVideos() {
    loading = true;
    try {
      const res = await api.getVideos({
        page: currentPage,
        limit: 24,
        search: search.trim(),
        source: selectedSource,
        sort: sort
      });

      if (res.success && res.data) {
        videos = res.data;
        totalPages = res.pagination?.totalPages || 1;
        totalVideos = res.pagination?.total || 0;
      }
    } finally {
      loading = false;
    }
  }

  function handleReset() {
    search = '';
    selectedSource = '';
    sort = 'newest';
    currentPage = 1;
  }
</script>

<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
    <div>
      <h1 class="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
        <Film class="w-6 h-6 text-indigo-500" />
        <span>Video Library</span>
      </h1>
      <p class="text-xs sm:text-sm text-slate-400 mt-1">
        Browse 11,000+ indexed streaming titles with live filter and search.
      </p>
    </div>
  </div>

  <FilterBar
    bind:search
    bind:selectedSource
    bind:sort
    {sources}
    totalResults={totalVideos}
    onReset={handleReset}
  />

  {#if loading}
    <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-6 gap-4">
      {#each Array(24) as _}
        <div class="flex flex-col bg-surface rounded-xl overflow-hidden border border-white/5 animate-pulse">
          <div class="aspect-video bg-slate-800/60 w-full"></div>
          <div class="p-3 space-y-2">
            <div class="h-3.5 bg-slate-800/80 rounded w-5/6"></div>
            <div class="h-3 bg-slate-800/40 rounded w-1/2"></div>
          </div>
        </div>
      {/each}
    </div>
  {:else if videos.length > 0}
    <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-6 gap-4">
      {#each videos as video (video.id)}
        <VideoCard {video} />
      {/each}
    </div>

    <Pagination
      {currentPage}
      {totalPages}
      onPageChange={(p) => {
        currentPage = p;
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
    />
  {:else}
    <div class="glass-panel rounded-2xl p-12 text-center border border-white/10 my-8">
      <AlertCircle class="w-12 h-12 text-slate-500 mx-auto mb-3" />
      <h3 class="text-lg font-bold text-white mb-2">No videos found</h3>
      <p class="text-sm text-slate-400 max-w-sm mx-auto mb-6">
        No records matched your search filters. Try clearing your search or switching providers.
      </p>
      <button
        onclick={handleReset}
        class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-500 transition-all shadow-glow"
      >
        <RefreshCw class="w-4 h-4" />
        <span>Reset All Filters</span>
      </button>
    </div>
  {/if}
</div>
