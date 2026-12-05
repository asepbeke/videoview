<script lang="ts">
  import { onMount } from 'svelte';
  import { Search, ArrowUpDown, X, Layers, RectangleVertical, RectangleHorizontal } from 'lucide-svelte';

  let {
    search = $bindable(''),
    selectedSource = $bindable(''),
    sort = $bindable('newest'),
    viewMode = $bindable<'portrait' | 'landscape'>('portrait'),
    sources = [],
    totalResults = 0,
    focusSearch = false,
    onReset
  }: {
    search: string;
    selectedSource: string;
    sort: string;
    viewMode?: 'portrait' | 'landscape';
    sources: { source: string; count: number }[];
    totalResults: number;
    focusSearch?: boolean;
    onReset?: () => void;
  } = $props();

  let searchInputEl: HTMLInputElement | null = $state(null);

  onMount(() => {
    if (focusSearch && searchInputEl) {
      searchInputEl.focus();
    }
  });
</script>

<div class="flex flex-col gap-4 mb-6">
  <!-- Search & Sort Row -->
  <div class="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
    <div class="relative flex-1 lg:max-w-md">
      <Search class="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
      <input
        bind:this={searchInputEl}
        type="search"
        bind:value={search}
        placeholder="Filter by title, keyword, or curator..."
        aria-label="Filter library videos"
        class="w-full bg-surface border border-white/10 rounded-xl pl-9 pr-9 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/25 transition-all"
      />
      {#if search}
        <button
          type="button"
          onclick={() => (search = '')}
          aria-label="Clear filter search"
          class="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-white hover:bg-white/10"
        >
          <X class="w-4 h-4" />
        </button>
      {/if}
    </div>

    <div class="flex flex-wrap items-center gap-2.5 shrink-0">
      <!-- Layout Orientation Switcher -->
      <div class="flex items-center bg-surface border border-white/10 rounded-xl p-1 gap-1" role="group" aria-label="Gallery layout">
        <button
          type="button"
          onclick={() => (viewMode = 'portrait')}
          aria-pressed={viewMode === 'portrait'}
          class={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
            viewMode === 'portrait'
              ? 'bg-indigo-600 text-white font-semibold'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <RectangleVertical class="w-3.5 h-3.5" />
          <span class="hidden sm:inline">Portrait</span>
        </button>
        <button
          type="button"
          onclick={() => (viewMode = 'landscape')}
          aria-pressed={viewMode === 'landscape'}
          class={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
            viewMode === 'landscape'
              ? 'bg-indigo-600 text-white font-semibold'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <RectangleHorizontal class="w-3.5 h-3.5" />
          <span class="hidden sm:inline">Landscape</span>
        </button>
      </div>

      <div class="flex items-center gap-2 bg-surface border border-white/10 rounded-xl px-3 py-2">
        <ArrowUpDown class="w-3.5 h-3.5 text-indigo-400 shrink-0" />
        <select
          bind:value={sort}
          aria-label="Sort videos"
          class="bg-transparent text-xs sm:text-sm text-slate-200 focus:outline-none cursor-pointer"
        >
          <option value="page_desc" class="bg-slate-900 text-white">Page (Highest First)</option>
          <option value="page_asc" class="bg-slate-900 text-white">Page (Lowest First)</option>
          <option value="newest" class="bg-slate-900 text-white">Newest First</option>
          <option value="oldest" class="bg-slate-900 text-white">Oldest First</option>
          <option value="title_asc" class="bg-slate-900 text-white">Title (A - Z)</option>
          <option value="title_desc" class="bg-slate-900 text-white">Title (Z - A)</option>
        </select>
      </div>

      <div class="px-3 py-2 rounded-xl bg-surface border border-white/10 text-xs font-mono text-slate-400">
        <span class="text-indigo-400 font-bold">{totalResults.toLocaleString()}</span> videos
      </div>
    </div>
  </div>

  <!-- Provider Pills -->
  <div class="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
    <button
      type="button"
      onclick={() => (selectedSource = '')}
      aria-pressed={selectedSource === ''}
      class={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all flex items-center gap-1.5 ${
        selectedSource === ''
          ? 'bg-indigo-600 text-white font-semibold'
          : 'bg-surface text-slate-400 border border-white/[0.06] hover:text-white hover:bg-white/5'
      }`}
    >
      <Layers class="w-3.5 h-3.5" />
      <span>All Sources</span>
    </button>

    {#each sources as s}
      {@const isSelected = selectedSource === s.source}
      <button
        type="button"
        onclick={() => (selectedSource = isSelected ? '' : s.source)}
        aria-pressed={isSelected}
        class={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all flex items-center gap-1.5 ${
          isSelected
            ? 'bg-indigo-600 text-white font-semibold'
            : 'bg-surface text-slate-400 border border-white/[0.06] hover:text-white hover:bg-white/5'
        }`}
      >
        <span>{s.source}</span>
        <span class={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${isSelected ? 'bg-white/20 text-white' : 'bg-white/10 text-slate-300'}`}>
          {s.count.toLocaleString()}
        </span>
      </button>
    {/each}

    {#if (selectedSource || search) && onReset}
      <button
        type="button"
        onclick={onReset}
        class="px-3 py-1.5 rounded-lg text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 flex items-center gap-1 ml-auto shrink-0 transition-colors"
      >
        <X class="w-3.5 h-3.5" />
        <span>Reset</span>
      </button>
    {/if}
  </div>
</div>
