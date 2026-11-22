<script lang="ts">
  import { onMount } from 'svelte';
  import { History, Film, Trash2, Clock } from 'lucide-svelte';
  import { historyStore } from '$lib/stores/storage';
  import VideoCard from '$lib/components/VideoCard.svelte';

  onMount(() => {
    historyStore.init();
  });

  function clearAll() {
    if (confirm('Clear all playback history?')) {
      historyStore.clear();
    }
  }
</script>

<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
  <div class="flex items-center justify-between mb-8">
    <div>
      <h1 class="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
        <History class="w-6 h-6 text-nexify-teal" />
        <span>Watch History</span>
      </h1>
      <p class="text-xs sm:text-sm text-slate-400 mt-1">
        Videos you have watched or previewed recently in portrait poster gallery.
      </p>
    </div>

    {#if $historyStore.length > 0}
      <button
        onclick={clearAll}
        class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 border border-rose-500/20 transition-all"
      >
        <Trash2 class="w-3.5 h-3.5" />
        <span>Clear History</span>
      </button>
    {/if}
  </div>

  {#if $historyStore.length > 0}
    <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-4">
      {#each $historyStore as video (video.id)}
        <VideoCard {video} layout="portrait" />
      {/each}
    </div>
  {:else}
    <div class="glass-panel rounded-2xl p-12 text-center border border-white/10 my-8">
      <Clock class="w-12 h-12 text-slate-600 mx-auto mb-3" />
      <h3 class="text-lg font-bold text-white mb-2">No watch history yet</h3>
      <p class="text-sm text-slate-400 max-w-sm mx-auto mb-6">
        Videos you open and play will automatically appear here so you can easily resume watching.
      </p>
      <a
        href="/library"
        class="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-nexify-teal text-[#091118] text-sm font-bold hover:bg-nexify-hover transition-all shadow-teal-glow"
      >
        <Film class="w-4 h-4" />
        <span>Start Watching</span>
      </a>
    </div>
  {/if}
</div>
