<script lang="ts">
  import { onMount } from 'svelte';
  import { Bookmark, Film, Trash2 } from 'lucide-svelte';
  import { favoritesStore } from '$lib/stores/storage';
  import VideoCard from '$lib/components/VideoCard.svelte';

  onMount(() => {
    favoritesStore.init();
  });

  function clearAll() {
    if (confirm('Clear all your saved bookmarks?')) {
      favoritesStore.clear();
    }
  }
</script>

<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
  <div class="flex items-center justify-between mb-8">
    <div>
      <h1 class="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
        <Bookmark class="w-6 h-6 text-nexify-teal fill-current" />
        <span>My Watchlist</span>
      </h1>
      <p class="text-xs sm:text-sm text-slate-400 mt-1">
        {$favoritesStore.length} saved video{$favoritesStore.length === 1 ? '' : 's'} stored in portrait poster gallery.
      </p>
    </div>

    {#if $favoritesStore.length > 0}
      <button
        onclick={clearAll}
        class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 border border-rose-500/20 transition-all"
      >
        <Trash2 class="w-3.5 h-3.5" />
        <span>Clear Watchlist</span>
      </button>
    {/if}
  </div>

  {#if $favoritesStore.length > 0}
    <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-4">
      {#each $favoritesStore as video (video.id)}
        <VideoCard {video} layout="portrait" />
      {/each}
    </div>
  {:else}
    <div class="glass-panel rounded-2xl p-12 text-center border border-white/10 my-8">
      <Bookmark class="w-12 h-12 text-slate-600 mx-auto mb-3" />
      <h3 class="text-lg font-bold text-white mb-2">Your watchlist is empty</h3>
      <p class="text-sm text-slate-400 max-w-sm mx-auto mb-6">
        Click the heart/bookmark icon on any video card to save it for quick access later.
      </p>
      <a
        href="/library"
        class="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-nexify-teal text-[#091118] text-sm font-bold hover:bg-nexify-hover transition-all shadow-teal-glow"
      >
        <Film class="w-4 h-4" />
        <span>Browse Videos</span>
      </a>
    </div>
  {/if}
</div>
