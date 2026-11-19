<script lang="ts">
  import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-svelte';

  let {
    currentPage = 1,
    totalPages = 1,
    onPageChange
  } = $props<{
    currentPage: number;
    totalPages: number;
    onPageChange: (p: number) => void;
  }>();

  let pages = $derived.by(() => {
    const list: number[] = [];
    const delta = 2;
    const start = Math.max(1, currentPage - delta);
    const end = Math.min(totalPages, currentPage + delta);
    for (let i = start; i <= end; i++) list.push(i);
    return { list, start, end };
  });
</script>

{#if totalPages > 1}
  <div class="flex flex-wrap items-center justify-center gap-2 mt-10 mb-6 select-none">
    <button
      onclick={() => onPageChange(1)}
      disabled={currentPage === 1}
      class="p-2 rounded-lg bg-surface border border-white/5 text-slate-400 hover:text-white hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
      title="First"
    >
      <ChevronsLeft class="w-4 h-4" />
    </button>

    <button
      onclick={() => onPageChange(currentPage - 1)}
      disabled={currentPage === 1}
      class="p-2 rounded-lg bg-surface border border-white/5 text-slate-400 hover:text-white hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
      title="Previous"
    >
      <ChevronLeft class="w-4 h-4" />
    </button>

    {#if pages.start > 1}
      <button
        onclick={() => onPageChange(1)}
        class="w-9 h-9 rounded-lg bg-surface border border-white/5 text-xs font-mono text-slate-400 hover:text-white hover:bg-white/5 transition-all"
      >
        1
      </button>
      {#if pages.start > 2}
        <span class="text-slate-600 px-1 font-mono">...</span>
      {/if}
    {/if}

    {#each pages.list as p}
      <button
        onclick={() => onPageChange(p)}
        class={`w-9 h-9 rounded-lg text-xs font-mono font-semibold transition-all ${
          p === currentPage
            ? 'bg-indigo-600 text-white shadow-glow'
            : 'bg-surface border border-white/5 text-slate-400 hover:text-white hover:bg-white/5'
        }`}
      >
        {p}
      </button>
    {/each}

    {#if pages.end < totalPages}
      {#if pages.end < totalPages - 1}
        <span class="text-slate-600 px-1 font-mono">...</span>
      {/if}
      <button
        onclick={() => onPageChange(totalPages)}
        class="w-9 h-9 rounded-lg bg-surface border border-white/5 text-xs font-mono text-slate-400 hover:text-white hover:bg-white/5 transition-all"
      >
        {totalPages}
      </button>
    {/if}

    <button
      onclick={() => onPageChange(currentPage + 1)}
      disabled={currentPage === totalPages}
      class="p-2 rounded-lg bg-surface border border-white/5 text-slate-400 hover:text-white hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
      title="Next"
    >
      <ChevronRight class="w-4 h-4" />
    </button>

    <button
      onclick={() => onPageChange(totalPages)}
      disabled={currentPage === totalPages}
      class="p-2 rounded-lg bg-surface border border-white/5 text-slate-400 hover:text-white hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
      title="Last"
    >
      <ChevronsRight class="w-4 h-4" />
    </button>
  </div>
{/if}
