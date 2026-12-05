<script lang="ts">
  import { Heart, LayoutGrid, Trash2, Check, X } from 'lucide-svelte';
  import { favoritesStore } from '$lib/stores/storage';
  import VideoCard from '$lib/components/VideoCard.svelte';

  let confirmingClear = $state(false);
</script>

<div class="max-w-7xl mx-auto py-2 sm:py-4">
  <div class="flex flex-wrap items-center justify-between gap-4 mb-8">
    <div>
      <h1 class="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
        <Heart class="w-6 h-6 text-indigo-400 fill-current" />
        <span>Favorites</span>
      </h1>
      <p class="text-xs sm:text-sm text-slate-400 mt-1">
        {$favoritesStore.length} saved video{$favoritesStore.length === 1 ? '' : 's'} stored locally in your browser.
      </p>
    </div>

    {#if $favoritesStore.length > 0}
      {#if confirmingClear}
        <div class="flex items-center gap-2">
          <span class="text-xs text-slate-300">Clear all?</span>
          <button
            type="button"
            onclick={() => {
              favoritesStore.clear();
              confirmingClear = false;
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

  {#if $favoritesStore.length > 0}
    <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
      {#each $favoritesStore as video (video.id)}
        <VideoCard {video} layout="portrait" />
      {/each}
    </div>
  {:else}
    <div class="glass-panel rounded-2xl p-12 text-center my-8">
      <Heart class="w-12 h-12 text-slate-600 mx-auto mb-3" />
      <h3 class="text-lg font-bold text-white mb-2">Your favorites list is empty</h3>
      <p class="text-sm text-slate-400 max-w-sm mx-auto mb-6">
        Tap the heart icon on any video card to save it here for quick access.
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
