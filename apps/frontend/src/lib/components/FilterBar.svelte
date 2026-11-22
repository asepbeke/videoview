<script lang="ts">
  import { Search, ArrowUpDown, X, Layers, RectangleVertical, RectangleHorizontal } from 'lucide-svelte';

  let {
    search = $bindable(''),
    selectedSource = $bindable(''),
    sort = $bindable('newest'),
    viewMode = $bindable<'portrait' | 'landscape'>('portrait'),
    sources = [],
    totalResults = 0,
    onReset
  } = $props<{
    search: string;
    selectedSource: string;
    sort: string;
    viewMode?: 'portrait' | 'landscape';
    sources: { source: string; count: number }[];
    totalResults: number;
    onReset?: () => void;
  }>();
</script>

<div class="flex flex-col gap-4 mb-6">
  <!-- Search & Sort Row -->
  <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
    <div class="relative flex-1 max-w-md">
      <Search class="w-4 h-4 absolute left-3.5 top-3 text-slate-400 pointer-events-none" />
      <input
        type="text"
        bind:value={search}
        placeholder="Search by title, keyword, or curator..."
        class="w-full bg-surface border border-white/10 rounded-xl pl-9 pr-9 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-nexify-teal/50 focus:ring-1 focus:ring-nexify-teal/30 transition-all"
      />
      {#if search}
        <button
          onclick={() => (search = '')}
          class="absolute right-3 top-2.5 p-0.5 rounded-full text-slate-400 hover:text-white hover:bg-white/10"
        >
          <X class="w-4 h-4" />
        </button>
      {/if}
    </div>

    <div class="flex items-center gap-3 shrink-0">
      <!-- Layout Orientation Switcher: Portrait vs Landscape -->
      <div class="flex items-center bg-surface border border-white/10 rounded-xl p-1 gap-1">
        <button
          type="button"
          onclick={() => (viewMode = 'portrait')}
          class={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
            viewMode === 'portrait'
              ? 'bg-nexify-teal text-[#091118] font-bold shadow-teal-glow'
              : 'text-slate-400 hover:text-white'
          }`}
          title="Portrait Gallery Mode"
        >
          <RectangleVertical class="w-3.5 h-3.5" />
          <span class="hidden sm:inline">Portrait</span>
        </button>
        <button
          type="button"
          onclick={() => (viewMode = 'landscape')}
          class={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
            viewMode === 'landscape'
              ? 'bg-nexify-teal text-[#091118] font-bold shadow-teal-glow'
              : 'text-slate-400 hover:text-white'
          }`}
          title="Landscape Mode"
        >
          <RectangleHorizontal class="w-3.5 h-3.5" />
          <span class="hidden sm:inline">Landscape</span>
        </button>
      </div>

      <div class="flex items-center gap-2 bg-surface border border-white/10 rounded-xl px-3 py-2">
        <ArrowUpDown class="w-3.5 h-3.5 text-nexify-teal" />
        <select
          bind:value={sort}
          class="bg-transparent text-xs sm:text-sm text-slate-200 focus:outline-none cursor-pointer"
        >
          <option value="newest" class="bg-slate-900 text-white">Newest First</option>
          <option value="oldest" class="bg-slate-900 text-white">Oldest First</option>
          <option value="title_asc" class="bg-slate-900 text-white">Title (A - Z)</option>
          <option value="title_desc" class="bg-slate-900 text-white">Title (Z - A)</option>
        </select>
      </div>

      <div class="px-3 py-2 rounded-xl bg-surface border border-white/10 text-xs font-mono text-slate-400">
        <span class="text-nexify-teal font-bold">{totalResults.toLocaleString()}</span> videos
      </div>
    </div>
  </div>

  <!-- Provider Pills -->
  <div class="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
    <button
      onclick={() => (selectedSource = '')}
      class={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all flex items-center gap-1.5 ${
        selectedSource === ''
          ? 'bg-nexify-teal text-[#091118] font-bold shadow-teal-glow'
          : 'bg-surface text-slate-400 border border-white/5 hover:text-white hover:bg-white/5'
      }`}
    >
      <Layers class="w-3.5 h-3.5" />
      <span>All Sources</span>
    </button>

    {#each sources as s}
      {@const isSelected = selectedSource === s.source}
      <button
        onclick={() => (selectedSource = isSelected ? '' : s.source)}
        class={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all flex items-center gap-1.5 ${
          isSelected
            ? 'bg-nexify-teal text-[#091118] font-bold shadow-teal-glow'
            : 'bg-surface text-slate-400 border border-white/5 hover:text-white hover:bg-white/5'
        }`}
      >
        <span>{s.source}</span>
        <span class="text-[10px] px-1.5 py-0.2 rounded-full bg-white/10 text-slate-300 font-mono">
          {s.count.toLocaleString()}
        </span>
      </button>
    {/each}

    {#if (selectedSource || search) && onReset}
      <button
        onclick={onReset}
        class="px-3 py-1.5 rounded-lg text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 flex items-center gap-1 ml-auto shrink-0 transition-colors"
      >
        <X class="w-3.5 h-3.5" />
        <span>Reset Filters</span>
      </button>
    {/if}
  </div>
</div>
