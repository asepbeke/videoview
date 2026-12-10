<script lang="ts">
  import { History, LayoutGrid, Trash2, Clock, Check, X } from 'lucide-svelte';
  import { historyStore } from '$lib/stores/storage';
  import VideoCard from '$lib/components/VideoCard.svelte';

  let confirmingClear = $state(false);
</script>

<div class="max-w-7xl mx-auto py-2 sm:py-4">
  <div class="flex flex-wrap items-center justify-between gap-4 mb-8">
    <div>
      <h1 class="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
        <History class="w-6 h-6 text-indigo-400" />
        <span>Watch History</span>
      </h1>
      <p class="text-xs sm:text-sm text-slate-400 mt-1">
        {$historyStore.length} recently watched video{$historyStore.length === 1 ? '' : 's'}.
      </p>
    </div>

    {#if $historyStore.length > 0}
      {#if confirmingClear}
        <div class="flex items-center gap-2">
          <span class="text-xs text-slate-300">Clear history?</span>
          <button
            type="button"
            onclick={() => {
              historyStore.clear();
              confirmingClear = false;
            }}
            class="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-rose-500/80 hover:bg-rose-500 text-white border border-rose-400/30 transition-all"
          >
            <Check class="w-3.5 h-3.5" />
            <span>Confirm</span>
          </button>
          <button
            type="button"
            onclick={() => (confirmingClear = false)}
            class="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-medium glass-pill text-slate-300 transition-all"
          >
            <X class="w-3.5 h-3.5" />
            <span>Cancel</span>
          </button>
        </div>
      {:else}
        <button
          type="button"
          onclick={() => (confirmingClear = true)}
          class="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/15 glass-pill border-rose-500/25 transition-all"
        >
          <Trash2 class="w-3.5 h-3.5" />
          <span>Clear History</span>
        </button>
      {/if}
    {/if}
  </div>

  {#if $historyStore.length > 0}
    <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
      {#each $historyStore as video (video.id)}
        <VideoCard {video} layout="portrait" />
      {/each}
    </div>
  {:else}
    <div class="glass-panel rounded-[32px] p-12 text-center my-8">
      <Clock class="w-12 h-12 text-slate-600 mx-auto mb-3" />
      <h3 class="text-lg font-bold text-white mb-2">No watch history yet</h3>
      <p class="text-sm text-slate-400 max-w-sm mx-auto mb-6">
        Videos you open will automatically appear here so you can easily resume watching.
      </p>
      <a
        href="/library"
        class="inline-flex items-center gap-2 px-6 py-2.5 rounded-full glass-pill-primary text-white text-sm font-semibold transition-all"
      >
        <LayoutGrid class="w-4 h-4" />
        <span>Browse Gallery</span>
      </a>
    </div>
  {/if}
</div>
