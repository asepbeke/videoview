<script lang="ts">
  import type { VideoRecord } from '@cinelib/shared';
  import { Play, Bookmark } from 'lucide-svelte';
  import { favoritesStore } from '$lib/stores/storage';

  let { video } = $props<{ video?: VideoRecord }>();

  let isFav = $derived(video ? $favoritesStore.some((v) => v.id === video.id) : false);

  function toggleFav() {
    if (video) favoritesStore.toggle(video);
  }

  // Fallback high quality artwork if video thumbnail is unavailable or for hero display
  let heroImage = $derived(
    video?.thumbnailUrl || "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=1200&q=80"
  );
  let heroTitle = $derived(video?.title || "Home Has a Magic All Its Own");
  const heroDesc = "Returning home awakens memories rekindles love, and restores a deep sense of belonging within.";
  let heroProvider = $derived(video?.provider || "Animation");
</script>

<div class="relative w-full h-[360px] rounded-3xl overflow-hidden bg-[#111923] border border-white/5 shadow-card-soft">
  <!-- Right-aligned Background Image with multi-stop dark vignette gradient -->
  <div class="absolute inset-0">
    <img
      src={heroImage}
      alt={heroTitle}
      class="w-full h-full object-cover object-right-top brightness-90 contrast-105"
    />
    <div class="absolute inset-0 bg-gradient-to-r from-[#0d141e] via-[#0d141e]/85 to-transparent w-[75%]"></div>
    <div class="absolute inset-0 bg-gradient-to-t from-[#0d141e] via-transparent to-black/30"></div>
  </div>

  <!-- Content Layer -->
  <div class="relative z-10 h-full p-8 flex flex-col justify-between max-w-xl">
    <!-- Top Tags -->
    <div class="flex items-center justify-between w-full">
      <div class="flex items-center gap-2">
        <span class="px-3.5 py-1 rounded-full text-xs font-medium bg-black/40 text-slate-200 border border-white/10 backdrop-blur-md">
          {heroProvider}
        </span>
        <span class="px-3.5 py-1 rounded-full text-xs font-medium bg-black/40 text-slate-200 border border-white/10 backdrop-blur-md">
          HD Quality
        </span>
      </div>
      
      <span class="px-3.5 py-1 rounded-full text-xs font-medium bg-black/40 text-slate-300 border border-white/10 backdrop-blur-md">
        Trending Video
      </span>
    </div>

    <!-- Title & Description -->
    <div class="space-y-3 my-auto pt-4">
      <h1 class="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight line-clamp-2">
        {heroTitle}
      </h1>
      <p class="text-xs sm:text-sm text-slate-300 leading-relaxed line-clamp-2 pr-6">
        {heroDesc}
      </p>
    </div>

    <!-- Bottom Buttons: Play Now (Neon Teal) & Download/List -->
    <div class="flex items-center gap-3.5 pt-2">
      <a
        href={video ? `/watch/${video.id}` : '/library'}
        class="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-nexify-teal text-[#091118] font-bold text-sm hover:bg-nexify-hover transition-all shadow-teal-glow hover:scale-105 active:scale-95"
      >
        <Play class="w-4 h-4 fill-current ml-0.5" />
        <span>Play Now</span>
      </a>

      <button
        onclick={toggleFav}
        class="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#182332]/90 text-slate-200 border border-white/10 text-sm font-semibold hover:bg-white/10 hover:text-white transition-all backdrop-blur-md"
      >
        <Bookmark class={`w-4 h-4 ${isFav ? 'text-nexify-teal fill-current' : 'text-slate-300'}`} />
        <span>{isFav ? 'Saved' : 'Download'}</span>
      </button>
    </div>
  </div>
</div>
