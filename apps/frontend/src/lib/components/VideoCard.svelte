<script lang="ts">
  import type { VideoRecord } from '@cinelib/shared';
  import { Play, Bookmark, Clock, User } from 'lucide-svelte';
  import { favoritesStore } from '$lib/stores/storage';

  let { video, compact = false } = $props<{ video: VideoRecord; compact?: boolean }>();

  const FALLBACK_THUMB = "data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22640%22%20height%3D%22360%22%20viewBox%3D%220%200%20640%20360%22%3E%3Crect%20fill%3D%22%230f1420%22%20width%3D%22640%22%20height%3D%22360%22%2F%3E%3Cpath%20d%3D%22M295%20150l60%2030-60%2030z%22%20fill%3D%22%23475569%22%2F%3E%3Ctext%20x%3D%2250%25%22%20y%3D%2265%25%22%20dominant-baseline%3D%22middle%22%20text-anchor%3D%22middle%22%20fill%3D%22%2364748b%22%20font-family%3D%22sans-serif%22%20font-size%3D%2216%22%3ECineLib%20Media%3C%2Ftext%3E%3C%2Fsvg%3E";

  let imgError = $state(false);

  function getBadgeColor(provider: string) {
    const p = (provider || '').toLowerCase();
    if (p.includes('vidara.to')) return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
    if (p.includes('vidara.so')) return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
    if (p.includes('playmogo.com')) return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20';
    return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
  }

  function toggleFav(e: MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    favoritesStore.toggle(video);
  }

  let isFav = $derived($favoritesStore.some((v) => v.id === video.id));
</script>

<a
  href={`/watch/${video.id}`}
  class="group relative flex flex-col bg-surface rounded-xl overflow-hidden border border-white/5 hover:border-indigo-500/40 hover:shadow-glow transition-all duration-300 cursor-pointer"
>
  <!-- Thumbnail 16:9 -->
  <div class="relative aspect-video w-full overflow-hidden bg-slate-900">
    <img
      src={imgError || !video.thumbnailUrl ? FALLBACK_THUMB : video.thumbnailUrl}
      alt={video.title}
      loading="lazy"
      onerror={() => (imgError = true)}
      class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
    />

    <!-- Vignette Gradient -->
    <div class="absolute inset-0 bg-gradient-to-t from-[#07090e] via-transparent to-black/20 opacity-80 group-hover:opacity-60 transition-opacity"></div>

    <!-- Provider & Bookmark -->
    <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
      <span class={`px-2 py-0.5 rounded-md text-[10px] font-semibold tracking-wide uppercase border backdrop-blur-md pointer-events-auto ${getBadgeColor(video.provider)}`}>
        {video.provider}
      </span>
      <button
        onclick={toggleFav}
        class={`p-1.5 rounded-full backdrop-blur-md transition-all duration-200 pointer-events-auto ${
          isFav ? 'bg-indigo-600 text-white shadow-glow' : 'bg-black/50 text-slate-300 hover:text-white hover:bg-black/80'
        }`}
        title={isFav ? 'Remove from favorites' : 'Add to favorites'}
      >
        <Bookmark class={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
      </button>
    </div>

    <!-- Hover Play Icon -->
    <div class="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
      <div class="w-12 h-12 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-glow-purple transform scale-75 group-hover:scale-100 transition-transform duration-300">
        <Play class="w-5 h-5 fill-current ml-0.5" />
      </div>
    </div>
  </div>

  <!-- Meta Info -->
  <div class={`flex flex-col p-3.5 flex-1 justify-between ${compact ? 'gap-1' : 'gap-2'}`}>
    <h3 class="text-xs sm:text-sm font-semibold text-slate-100 line-clamp-2 group-hover:text-indigo-300 transition-colors">
      {video.title}
    </h3>

    <div class="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-white/5">
      <div class="flex items-center gap-1.5 truncate">
        <User class="w-3 h-3 text-slate-500 shrink-0" />
        <span class="truncate hover:text-slate-300">{video.username || 'Anonymous'}</span>
      </div>
      <span class="text-[10px] font-mono text-slate-500 shrink-0">#{video.id}</span>
    </div>
  </div>
</a>
