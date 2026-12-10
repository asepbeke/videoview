<script lang="ts">
  import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, CornerDownLeft } from 'lucide-svelte';

  let {
    currentPage = 1,
    totalPages = 1,
    onPageChange
  }: {
    currentPage: number;
    totalPages: number;
    onPageChange: (p: number) => void;
  } = $props();

  let jumpInput = $state('');

  let pages = $derived.by(() => {
    const list: number[] = [];
    const delta = 2;
    const start = Math.max(1, currentPage - delta);
    const end = Math.min(totalPages, currentPage + delta);
    for (let i = start; i <= end; i++) list.push(i);
    return { list, start, end };
  });

  function handleJump(e: SubmitEvent) {
    e.preventDefault();
    const num = parseInt(jumpInput, 10);
    if (isNaN(num)) return;
    const target = Math.max(1, Math.min(totalPages, num));
    if (target !== currentPage) {
      onPageChange(target);
    }
    jumpInput = '';
  }
</script>

{#if totalPages > 1}
  <nav aria-label="Pagination" class="flex flex-wrap items-center justify-center gap-3 mt-10 mb-6 select-none">
    <div class="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
      <button
        type="button"
        onclick={() => onPageChange(1)}
        disabled={currentPage === 1}
        aria-label="First page"
        class="p-2 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full glass-pill text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
      >
        <ChevronsLeft class="w-4 h-4" />
      </button>

      <button
        type="button"
        onclick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        aria-label="Previous page"
        class="p-2 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full glass-pill text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
      >
        <ChevronLeft class="w-4 h-4" />
      </button>

      {#if pages.start > 1}
        <button
          type="button"
          onclick={() => onPageChange(1)}
          aria-label="Page 1"
          class="w-9 h-9 rounded-full glass-pill text-xs font-mono text-slate-400 hover:text-white transition-all"
        >
          1
        </button>
        {#if pages.start > 2}
          <span class="text-slate-600 px-1 font-mono" aria-hidden="true">...</span>
        {/if}
      {/if}

      {#each pages.list as p}
        <button
          type="button"
          onclick={() => onPageChange(p)}
          aria-label={`Page ${p}`}
          aria-current={p === currentPage ? 'page' : undefined}
          class={`w-9 h-9 rounded-full text-xs font-mono font-semibold transition-all ${
            p === currentPage
              ? 'glass-pill-primary text-white font-bold'
              : 'glass-pill text-slate-400 hover:text-white'
          }`}
        >
          {p}
        </button>
      {/each}

      {#if pages.end < totalPages}
        {#if pages.end < totalPages - 1}
          <span class="text-slate-600 px-1 font-mono" aria-hidden="true">...</span>
        {/if}
        <button
          type="button"
          onclick={() => onPageChange(totalPages)}
          aria-label={`Page ${totalPages}`}
          class="w-9 h-9 rounded-full glass-pill text-xs font-mono text-slate-400 hover:text-white transition-all"
        >
          {totalPages}
        </button>
      {/if}

      <button
        type="button"
        onclick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        aria-label="Next page"
        class="p-2 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full glass-pill text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
      >
        <ChevronRight class="w-4 h-4" />
      </button>

      <button
        type="button"
        onclick={() => onPageChange(totalPages)}
        disabled={currentPage === totalPages}
        aria-label="Last page"
        class="p-2 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full glass-pill text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
      >
        <ChevronsRight class="w-4 h-4" />
      </button>
    </div>

    <!-- Jump to Page Form -->
    <form
      onsubmit={handleJump}
      class="flex items-center gap-1.5 pl-3 border-l border-white/10"
    >
      <label for="jump-page-input" class="text-xs text-slate-400 font-medium">
        Go to
      </label>
      <input
        id="jump-page-input"
        type="number"
        min="1"
        max={totalPages}
        bind:value={jumpInput}
        placeholder={String(currentPage)}
        class="w-16 glass-input rounded-full px-3 py-1.5 text-xs font-mono text-white placeholder-slate-500 transition-all"
      />
      <button
        type="submit"
        aria-label="Jump to page"
        class="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full glass-pill hover:bg-violet-500/20 hover:text-white hover:border-violet-400/40 text-xs font-semibold text-slate-200 transition-all"
      >
        <span>Go</span>
        <CornerDownLeft class="w-3 h-3" />
      </button>
    </form>
  </nav>
{/if}
