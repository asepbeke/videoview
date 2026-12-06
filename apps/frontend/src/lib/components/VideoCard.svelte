<script lang="ts">
  import type { VideoRecord } from '@cinelib/shared';
  import { Play, Heart, ExternalLink } from 'lucide-svelte';
  import { favoritesStore } from '$lib/stores/storage';
  import { openInPlayerTab } from '$lib/stores/playbackTabs';

  let {
    video,
    compact = false,
    layout = 'portrait',
    openInNewTab = true
  }: {
    video: VideoRecord;
    compact?: boolean;
    layout?: 'portrait' | 'landscape';
    openInNewTab?: boolean;
  } = $props();

  const FALLBACK_THUMB =
    "data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22600%22%20height%3D%22900%22%20viewBox%3D%220%200%20600%20900%22%3E%3Crect%20fill%3D%22%23111923%22%20width%3D%22600%22%20height%3D%22900%22%2F%3E%3Cpath%20d%3D%22M275%20420l60%2030-60%2030z%22%20fill%3D%22%236366f1%22%2F%3E%3Ctext%20x%3D%2250%25%22%20y%3D%2255%25%22%20dominant-baseline%3D%22middle%22%20text-anchor%3D%22middle%22%20fill%3D%22%2394a3b8%22%20font-family%3D%22sans-serif%22%20font-size%3D%2222%22%3ENexify%3C%2Ftext%3E%3C%2Fsvg%3E";

  let imgError = $state(false);
  let isFav = $derived($favoritesStore.some((v) => v.id === video.id));

  function toggleFav() {
    favoritesStore.toggle(video);
  }
</script>

<article class="group relative flex flex-col bg-[#111923] rounded-2xl overflow-hidden border border-white/[0.08] hover:border-indigo-400/50 hover:shadow-card-soft transition-all duration-300">
  <!-- Thumbnail Link -->
  <div class={`relative w-full overflow-hidden bg-[#0d141f] ${layout === 'portrait' ? 'aspect-[2/3]' : 'aspect-video'}`}>
    <a
      href={`/watch/${video.id}`}
      target={openInNewTab ? 'nexify_player' : undefined}
      onclick={(e) => {
        if (openInNewTab) {
          e.preventDefault();
          openInPlayerTab(video);
        }
      }}
      aria-label={`Watch ${video.title}`}
      class="block w-full h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-400"
    >
      <img
        src={imgError || !video.thumbnailUrl ? FALLBACK_THUMB : video.thumbnailUrl}
        alt={video.title}
        loading="lazy"
        decoding="async"
        onerror={() => (imgError = true)}
        class="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
      />

      <!-- Vignette Gradient -->
      <div class="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/30 opacity-80 group-hover:opacity-60 transition-opacity"></div>

      <!-- Hover Play CTA -->
      <div class="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
        <div class="w-11 h-11 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-accent-glow transform scale-90 group-hover:scale-100 transition-transform duration-300">
          <Play class="w-5 h-5 fill-current ml-0.5" />
        </div>
      </div>
    </a>

    <!-- Top Overlay: Provider Tag + Favorite Button (Sibling to link, never clipped) -->
    <div class="absolute top-2 left-2 right-2 flex items-center justify-between gap-1.5 pointer-events-none">
      <div class="flex items-center gap-1 min-w-0 max-w-[calc(100%-38px)]">
        <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wide uppercase bg-black/75 text-slate-200 border border-white/10 backdrop-blur-md truncate">
          {video.provider}
        </span>
        {#if video.pageNumber && video.pageNumber > 0}
          <span class="hidden sm:inline-block px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-black/75 text-indigo-300 border border-indigo-400/30 backdrop-blur-md shrink-0">
            P.{video.pageNumber}
          </span>
        {/if}
      </div>

      <button
        type="button"
        onclick={toggleFav}
        aria-label={isFav ? `Remove ${video.title} from favorites` : `Add ${video.title} to favorites`}
        aria-pressed={isFav}
        class={`w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md transition-all duration-200 pointer-events-auto shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
          isFav
            ? 'bg-rose-500 text-white shadow-[0_0_12px_rgba(244,63,94,0.45)]'
            : 'bg-black/70 text-slate-200 hover:text-white hover:bg-black/90 border border-white/10'
        }`}
      >
        <Heart class={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
      </button>
    </div>
  </div>

  <!-- Meta Info -->
  <div class={`flex flex-col p-3 flex-1 justify-between ${compact ? 'gap-1.5' : 'gap-2'}`}>
    <a
      href={`/watch/${video.id}`}
      target={openInNewTab ? 'nexify_player' : undefined}
      onclick={(e) => {
        if (openInNewTab) {
          e.preventDefault();
          openInPlayerTab(video);
        }
      }}
      class="text-xs sm:text-sm font-semibold text-slate-100 line-clamp-2 leading-snug hover:text-indigo-300 transition-colors focus-visible:outline-none focus-visible:underline"
      title={video.title}
    >
      {video.title}
    </a>

    <div class="flex items-center justify-between text-[11px] text-slate-400 pt-1.5 border-t border-white/[0.06] gap-2">
      <span class="truncate">{video.username || 'Anonymous'}</span>
      {#if video.videoUrl}
        <a
          href={video.videoUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open external source for ${video.title}`}
          class="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white text-[10px] font-medium transition-colors shrink-0 min-h-[26px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
        >
          <span>Source</span>
          <ExternalLink class="w-2.5 h-2.5" />
        </a>
      {/if}
    </div>
  </div>
</article>
