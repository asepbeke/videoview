<script lang="ts">
  import { onMount } from 'svelte';
  import { page as sveltePage } from '$app/stores';
  import type { VideoRecord } from '@cinelib/shared';
  import { api } from '$lib/api/client';
  import FilterBar from '$lib/components/FilterBar.svelte';
  import VideoCard from '$lib/components/VideoCard.svelte';
  import Pagination from '$lib/components/Pagination.svelte';
  import { LayoutGrid, AlertCircle, RefreshCw } from 'lucide-svelte';

  let videos: VideoRecord[] = $state([]);
  let loading = $state(true);
  let errorMsg = $state('');
  let currentPage = $state(1);
  let totalPages = $state(1);
  let totalVideos = $state(0);

  let search = $state('');
  let selectedSource = $state('');
  let sort = $state('page_desc');
  let viewMode = $state<'portrait' | 'landscape'>('portrait');
  let sources: { source: string; count: number }[] = $state([]);
  let focusSearch = $state(false);
  let initialized = $state(false);

  let debounceTimer: ReturnType<typeof setTimeout> | null = null;
  let prevFilterKey = '';

  onMount(async () => {
    const sp = $sveltePage.url.searchParams;
    const q = sp.get('search') || '';
    const src = sp.get('source') || '';
    const s = sp.get('sort') || '';
    focusSearch = sp.get('focus') === 'search';

    if (q) search = q;
    if (src) selectedSource = src;
    if (s && ['page_desc', 'page_asc', 'newest', 'oldest', 'title_asc', 'title_desc'].includes(s)) {
      sort = s;
    }

    prevFilterKey = `${search}|${selectedSource}|${sort}|${viewMode}`;
    initialized = true;

    const srcRes = await api.getSources();
    if (srcRes.success && srcRes.data) {
      sources = srcRes.data;
    }
  });

  $effect(() => {
    if (!initialized) return;

    const _s = search;
    const _src = selectedSource;
    const _sort = sort;
    const _vm = viewMode;
    const _p = currentPage;

    const filterKey = `${_s}|${_src}|${_sort}|${_vm}`;
    if (filterKey !== prevFilterKey) {
      prevFilterKey = filterKey;
      if (currentPage !== 1) {
        currentPage = 1;
        return;
      }
    }

    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      loadVideos(_p);
    }, 180);

    return () => {
      if (debounceTimer) clearTimeout(debounceTimer);
    };
  });

  async function loadVideos(pageToLoad = currentPage) {
    loading = true;
    errorMsg = '';
    try {
      const res = await api.getVideos({
        page: pageToLoad,
        limit: 24,
        search: search.trim(),
        source: selectedSource,
        sort
      });

      if (res.success && res.data) {
        videos = res.data;
        totalPages = res.pagination?.totalPages || 1;
        totalVideos = res.pagination?.total || 0;
      } else {
        errorMsg = res.error || 'Failed to load gallery videos.';
      }
    } catch (err: any) {
      errorMsg = err?.message || 'Network error loading videos.';
    } finally {
      loading = false;
    }
  }

  function handleReset() {
    search = '';
    selectedSource = '';
    sort = 'page_desc';
    currentPage = 1;
  }
</script>

<div class="max-w-7xl mx-auto py-2 sm:py-4">
  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
    <div>
      <h1 class="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
        <LayoutGrid class="w-6 h-6 text-indigo-400" />
        <span>Video Gallery</span>
      </h1>
      <p class="text-xs sm:text-sm text-slate-400 mt-1">
        {#if totalVideos > 0}
          Browse {totalVideos.toLocaleString()} indexed streaming titles.
        {:else}
          Browse indexed streaming titles across all providers.
        {/if}
      </p>
    </div>
  </div>

  <FilterBar
    bind:search
    bind:selectedSource
    bind:sort
    bind:viewMode
    {sources}
    totalResults={totalVideos}
    {focusSearch}
    onReset={handleReset}
  />

  {#if loading}
    <div
      class={viewMode === 'portrait'
        ? 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4'
        : 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-4'}
    >
      {#each Array(12) as _}
        <div class="flex flex-col bg-[#111923] rounded-2xl overflow-hidden border border-white/[0.06] animate-pulse">
          <div class={`w-full bg-slate-800/60 ${viewMode === 'portrait' ? 'aspect-[2/3]' : 'aspect-video'}`}></div>
          <div class="p-3 space-y-2">
            <div class="h-3.5 bg-slate-800/80 rounded w-5/6"></div>
            <div class="h-3 bg-slate-800/40 rounded w-1/2"></div>
          </div>
        </div>
      {/each}
    </div>
  {:else if errorMsg}
    <div class="glass-panel rounded-2xl p-10 text-center my-8">
      <AlertCircle class="w-10 h-10 text-rose-400 mx-auto mb-3" />
      <h3 class="text-lg font-bold text-white mb-2">Failed to Load Gallery</h3>
      <p class="text-sm text-slate-400 max-w-sm mx-auto mb-6">{errorMsg}</p>
      <button
        type="button"
        onclick={() => loadVideos(currentPage)}
        class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-all"
      >
        <RefreshCw class="w-4 h-4" />
        <span>Retry</span>
      </button>
    </div>
  {:else if videos.length > 0}
    <div
      class={viewMode === 'portrait'
        ? 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4'
        : 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-4'}
    >
      {#each videos as video (video.id)}
        <VideoCard {video} layout={viewMode} />
      {/each}
    </div>

    <Pagination
      {currentPage}
      {totalPages}
      onPageChange={(p: number) => {
        currentPage = p;
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
    />
  {:else}
    <div class="glass-panel rounded-2xl p-12 text-center my-8">
      <AlertCircle class="w-12 h-12 text-slate-500 mx-auto mb-3" />
      <h3 class="text-lg font-bold text-white mb-2">No videos found</h3>
      <p class="text-sm text-slate-400 max-w-sm mx-auto mb-6">
        No records matched your search filters. Try clearing your search or switching providers.
      </p>
      <button
        type="button"
        onclick={handleReset}
        class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-all shadow-accent-glow"
      >
        <RefreshCw class="w-4 h-4" />
        <span>Reset All Filters</span>
      </button>
    </div>
  {/if}
</div>
