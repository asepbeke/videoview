<script lang="ts">
  import type { VideoRecord } from '@cinelib/shared';
  import { Play, Heart, Clock } from 'lucide-svelte';
  import { favoritesStore } from '$lib/stores/storage';

  let { video, compact = false } = $props<{ video: VideoRecord; compact?: boolean }>();

  const FALLBACK_THUMB = "data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22640%22%20height%3D%22360%22%20viewBox%3D%220%200%20640%20360%22%3E%3Crect%20fill%3D%22%23111923%22%20width%3D%22640%22%20height%3D%22360%22%2F%3E%3Cpath%20d%3D%22M295%20150l60%2030-60%2030z%22%20fill%3D%22%2300e5b0%22%2F%3E%3Ctext%20x%3D%2250%25%22%20y%3D%2265%25%22%20dominant-baseline%3D%22middle%22%20text-anchor%3D%22middle%22%20fill%3D%22%2394a3b8%22%20font-family%3D%22sans-serif%22%20font-size%3D%2216%22%3ENexify%20Media%3C%2Ftext%3E%3C%2Fsvg%3E";

  let imgError = $state(false);

  function toggleFav(e: MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    favoritesStore.toggle(video);
  }

  let isFav = $derived($favoritesStore.some((v) => v.id === video.id));
</script>

<a
  href={`/watch/${video.id}`}
  class="group relative flex flex-col bg-[#111923] rounded-2xl overflow-hidden border border-white/5 hover:border-nexify-teal/40 hover:shadow-card-soft transition-all duration-300 cursor-pointer"
>
  <!-- Thumbnail 16:9 -->
  <div class="relative aspect-video w-full overflow-hidden bg-[#0d141f]">
    <img
      src={imgError || !video.thumbnailUrl ? FALLBACK_THUMB : video.thumbnailUrl}
      alt={video.title}
      loading="lazy"
      onerror={() => (imgError = true)}
      class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
    />

    <!-- Vignette Gradient -->
    <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 opacity-80 group-hover:opacity-60 transition-opacity"></div>

    <!-- Provider Tag & Favorite Button -->
    <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
      <span class="px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wide uppercase bg-black/50 text-slate-200 border border-white/10 backdrop-blur-md pointer-events-auto">
        {video.provider}
      </span>
      <button
        onclick={toggleFav}
        class={`p-1.5 rounded-full backdrop-blur-md transition-all duration-200 pointer-events-auto ${
          isFav ? 'bg-rose-500 text-white shadow-[0_0_10px_rgba(244,63,94,0.5)]' : 'bg-black/50 text-slate-300 hover:text-white hover:bg-black/80'
        }`}
        title={isFav ? 'Remove from favorites' : 'Add to favorites'}
      >
        <Heart class={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
      </button>
    </div>

    <!-- Hover Play Icon in Neon Teal -->
    <div class="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
      <div class="w-11 h-11 rounded-full bg-nexify-teal text-[#091118] flex items-center justify-center shadow-teal-glow transform scale-90 group-hover:scale-100 transition-transform duration-300">
        <Play class="w-4 h-4 fill-current ml-0.5" />
      </div>
    </div>
  </div>

  <!-- Meta Info -->
  <div class={`flex flex-col p-3.5 flex-1 justify-between ${compact ? 'gap-1' : 'gap-2'}`}>
    <h3 class="text-xs sm:text-sm font-semibold text-slate-100 line-clamp-1 group-hover:text-nexify-teal transition-colors">
      {video.title}
    </h3>

    <div class="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-white/5">
      <span class="truncate hover:text-slate-300">{video.username || 'Anonymous'}</span>
      <span class="text-[10px] font-mono text-slate-500 shrink-0">#{video.id}</span>
    </div>
  </div>
</a>
