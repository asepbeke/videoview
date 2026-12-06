<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import type { VideoRecord } from '@cinelib/shared';
  import { Play, Bookmark, Sparkles, User, Calendar, ChevronLeft, ChevronRight } from 'lucide-svelte';
  import { favoritesStore } from '$lib/stores/storage';

  let { featured = [] }: { featured?: VideoRecord[] } = $props();

  let currentIndex = $state(0);
  let intervalId: any = null;

  onMount(() => {
    if (featured.length > 1) {
      intervalId = setInterval(() => {
        currentIndex = (currentIndex + 1) % featured.length;
      }, 7000);
    }
  });

  onDestroy(() => {
    if (intervalId) clearInterval(intervalId);
  });

  let currentVideo = $derived(featured[currentIndex] || null);
  let isFav = $derived(currentVideo ? $favoritesStore.some((v) => v.id === currentVideo.id) : false);

  function prev() {
    currentIndex = (currentIndex - 1 + featured.length) % featured.length;
  }

  function next() {
    currentIndex = (currentIndex + 1) % featured.length;
  }

  function toggleFav() {
    if (currentVideo) {
      favoritesStore.toggle(currentVideo);
    }
  }
</script>

{#if currentVideo}
  <div class="relative w-full rounded-2xl overflow-hidden glass-panel border border-white/10 mb-8 sm:mb-12 shadow-2xl">
    <div class="relative aspect-[21/9] sm:aspect-[2.4/1] w-full min-h-[360px] sm:min-h-[440px] max-h-[560px]">
      <img
        src={currentVideo.thumbnailUrl}
        alt={currentVideo.title}
        class="w-full h-full object-cover brightness-50 contrast-110 filter transform scale-105 transition-all duration-1000 ease-out"
      />

      <div class="absolute inset-0 bg-gradient-to-t from-[#07090e] via-[#07090e]/60 to-transparent"></div>
      <div class="absolute inset-0 bg-gradient-to-r from-[#07090e] via-[#07090e]/80 to-transparent"></div>

      <div class="absolute inset-0 p-6 sm:p-10 lg:p-12 flex flex-col justify-end max-w-3xl z-10">
        <div class="flex flex-wrap items-center gap-2 mb-3">
          <span class="px-2.5 py-1 rounded-md text-[11px] font-bold tracking-wider uppercase bg-indigo-600 text-white shadow-glow flex items-center gap-1.5">
            <Sparkles class="w-3 h-3" /> Featured Spotlight
          </span>
          <span class="px-2.5 py-1 rounded-md text-[11px] font-semibold uppercase border backdrop-blur-md bg-white/5 border-white/10 text-indigo-300">
            {currentVideo.provider}
          </span>
        </div>

        <h1 class="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight mb-3 line-clamp-2">
          {currentVideo.title}
        </h1>

        <div class="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-300 mb-6">
          <div class="flex items-center gap-1.5">
            <User class="w-3.5 h-3.5 text-indigo-400" />
            <span>{currentVideo.username || 'Curator'}</span>
          </div>
          <span>•</span>
          <span class="text-xs px-2 py-0.5 rounded bg-white/10 font-mono text-slate-300">
            ID #{currentVideo.id}
          </span>
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <a
            href={`/watch/${currentVideo.id}`}
            target="nexify_player"
            class="flex items-center gap-2.5 px-6 py-3 rounded-xl bg-white text-slate-950 font-bold text-sm hover:bg-slate-200 transition-all shadow-glow hover:scale-[1.02] active:scale-[0.98]"
          >
            <Play class="w-4 h-4 fill-current ml-0.5" />
            <span>Watch Now</span>
          </a>

          <button
            onclick={toggleFav}
            class={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium border backdrop-blur-md transition-all ${
              isFav ? 'bg-indigo-600 text-white border-indigo-500 shadow-glow' : 'bg-white/10 text-white border-white/10 hover:bg-white/20'
            }`}
          >
            <Bookmark class={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
            <span>{isFav ? 'In Watchlist' : 'Add to List'}</span>
          </button>
        </div>
      </div>

      {#if featured.length > 1}
        <div class="absolute bottom-6 right-6 z-20 flex items-center gap-2">
          <button
            onclick={prev}
            class="p-2 rounded-full bg-black/40 hover:bg-black/80 text-white border border-white/10 backdrop-blur-md transition-all"
            aria-label="Previous"
          >
            <ChevronLeft class="w-5 h-5" />
          </button>
          <div class="flex gap-1.5 px-2">
            {#each featured as _, idx}
              <button
                onclick={() => (currentIndex = idx)}
                class={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === currentIndex ? 'w-6 bg-indigo-500' : 'w-1.5 bg-white/30 hover:bg-white/60'
                }`}
                aria-label={`Slide ${idx + 1}`}
              ></button>
            {/each}
          </div>
          <button
            onclick={next}
            class="p-2 rounded-full bg-black/40 hover:bg-black/80 text-white border border-white/10 backdrop-blur-md transition-all"
            aria-label="Next"
          >
            <ChevronRight class="w-5 h-5" />
          </button>
        </div>
      {/if}
    </div>
  </div>
{/if}
