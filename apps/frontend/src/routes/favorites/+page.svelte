<script lang="ts">
  import { onMount } from 'svelte';
  import type { VideoRecord } from '@cinelib/shared';
  import { Heart, LayoutGrid, Trash2, Check, X, Search } from 'lucide-svelte';
  import { api } from '$lib/api/client';
  import { favoritesStore } from '$lib/stores/storage';
  import VideoCard from '$lib/components/VideoCard.svelte';
  import Pagination from '$lib/components/Pagination.svelte';

  let videos: VideoRecord[] = $state([]);
  let loading = $state(true);
  let confirmingClear = $state(false);

  let page = $state(1);
  let limit = $state(24);
  let total = $state(0);
  let totalPages = $state(1);
  let search = $state('');
  let sort = $state('newest');
  let searchTimer: ReturnType<typeof setTimeout> | null = null;

  async function loadFavorites() {
    loading = true;
    const res = await api.getFavorites({ page, limit, search, sort });
    if (res.success && Array.isArray(res.data)) {
      videos = res.data;
      total = res.pagination?.total ?? res.data.length;
      totalPages = Math.max(1, res.pagination?.totalPages ?? 1);
    } else {
      videos = [];
      total = 0;
      totalPages = 1;
    }
    loading = false;
  }

  onMount(() => {
    loadFavorites();
  });

  // Sync list when favoriteStore changes (e.g. user un-favorites a card directly on this page)
  $effect(() => {
    const storeIds = new Set($favoritesStore.map((v) => v.id));
    if (!loading && videos.some((v) => !storeIds.has(v.id))) {
      loadFavorites();
    }
  });

  function handleSearchInput(val: string) {
    search = val;
    if (searchTimer) clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      page = 1;
      loadFavorites();
    }, 250);
  }

  function handleSortChange(val: string) {
    sort = val;
    page = 1;
    loadFavorites();
  }

  function handlePageChange(newPage: number) {
    page = newPage;
    loadFavorites();
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function formatSavedDate(iso?: string): string {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  }
</script>

<div class="max-w-7xl mx-auto py-2 sm:py-4">
  <div class="flex flex-wrap items-center justify-between gap-4 mb-6">
    <div>
      <h1 class="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
        <Heart class="w-6 h-6 text-rose-400 fill-current" />
        <span>Favorites</span>
      </h1>
      <p class="text-xs sm:text-sm text-slate-400 mt-1">
        {total} saved video{total === 1 ? '' : 's'} persisted in database.
      </p>
    </div>

    {#if total > 0}
      {#if confirmingClear}
        <div class="flex items-center gap-2">
          <span class="text-xs text-slate-300">Clear all?</span>
          <button
            type="button"
            onclick={async () => {
              await favoritesStore.clear();
              confirmingClear = false;
              page = 1;
              loadFavorites();
            }}
            class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white transition-colors"
          >
            <Check class="w-3.5 h-3.5" />
            <span>Confirm</span>
          </button>
          <button
            type="button"
            onclick={() => (confirmingClear = false)}
            class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 transition-colors"
          >
            <X class="w-3.5 h-3.5" />
            <span>Cancel</span>
          </button>
        </div>
      {:else}
        <button
          type="button"
          onclick={() => (confirmingClear = true)}
          class="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 border border-rose-500/20 transition-all"
        >
          <Trash2 class="w-3.5 h-3.5" />
          <span>Clear All</span>
        </button>
      {/if}
    {/if}
  </div>

  <!-- Search & Sort Controls -->
  <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-6">
    <div class="relative flex-1 max-w-md">
      <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input
        type="search"
        value={search}
        oninput={(e) => handleSearchInput((e.target as HTMLInputElement).value)}
        placeholder="Search favorites by title or curator..."
        class="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#111923] border border-white/10 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-400 transition-colors"
      />
    </div>

    <select
      value={sort}
      onchange={(e) => handleSortChange((e.target as HTMLSelectElement).value)}
      aria-label="Sort favorites"
      class="px-3.5 py-2.5 rounded-xl bg-[#111923] border border-white/10 text-sm text-slate-200 focus:outline-none focus:border-indigo-400"
    >
      <option value="newest">Newest Saved</option>
      <option value="oldest">Oldest Saved</option>
      <option value="title_asc">Title (A-Z)</option>
      <option value="title_desc">Title (Z-A)</option>
    </select>
  </div>

  {#if loading}
    <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
      {#each Array(6) as _}
        <div class="aspect-[2/3] rounded-2xl bg-[#111923] animate-pulse border border-white/[0.06]"></div>
      {/each}
    </div>
  {:else if videos.length > 0}
    <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
      {#each videos as video (video.id)}
        <div class="flex flex-col gap-1.5">
          <VideoCard {video} layout="portrait" />
          {#if video.favoritedAt}
            <span class="text-[10px] text-slate-500 px-1 truncate">
              Saved {formatSavedDate(video.favoritedAt)}
            </span>
          {/if}
        </div>
      {/each}
    </div>

    {#if totalPages > 1}
      <div class="mt-8">
        <Pagination currentPage={page} {totalPages} onPageChange={handlePageChange} />
      </div>
    {/if}
  {:else}
    <div class="glass-panel rounded-2xl p-12 text-center my-8">
      <Heart class="w-12 h-12 text-slate-600 mx-auto mb-3" />
      <h3 class="text-lg font-bold text-white mb-2">
        {search ? 'No matching favorites' : 'Your favorites list is empty'}
      </h3>
      <p class="text-sm text-slate-400 max-w-sm mx-auto mb-6">
        {search
          ? 'Try adjusting your search query.'
          : 'Tap the heart icon on any video card or player page to save it here.'}
      </p>
      <a
        href="/library"
        class="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-all shadow-accent-glow"
      >
        <LayoutGrid class="w-4 h-4" />
        <span>Browse Gallery</span>
      </a>
    </div>
  {/if}
</div>
