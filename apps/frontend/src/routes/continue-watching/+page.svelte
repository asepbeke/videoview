<script lang="ts">
  import { onMount } from 'svelte';
  import { Play, Trash2, PlayCircle, LayoutGrid, Clock, PauseCircle } from 'lucide-svelte';
  import { api, type ContinueWatchingItem } from '$lib/api/client';
  import { watchHistoryStore } from '$lib/stores/storage';
  import { openInPlayerTab } from '$lib/stores/playbackTabs';
  import Pagination from '$lib/components/Pagination.svelte';

  let items: ContinueWatchingItem[] = $state([]);
  let loading = $state(true);
  let page = $state(1);
  let limit = $state(24);
  let total = $state(0);
  let totalPages = $state(1);

  const FALLBACK_THUMB =
    "data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22600%22%20height%3D%22338%22%20viewBox%3D%220%200%20600%20338%22%3E%3Crect%20fill%3D%22%23111923%22%20width%3D%22600%22%20height%3D%22338%22%2F%3E%3C%2Fsvg%3E";

  function formatDuration(sec: number): string {
    if (!Number.isFinite(sec) || sec <= 0) return '0:00';
    const totalSec = Math.floor(sec);
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    if (hrs > 0) {
      return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${mins}:${String(secs).padStart(2, '0')}`;
  }

  function formatLastWatched(iso: string): string {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const diffMs = Date.now() - d.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 1) return 'Just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }

  async function loadContinueWatching() {
    loading = true;
    const res = await api.getWatchHistory({ page, limit, includeCompleted: false });
    if (res.success && Array.isArray(res.data)) {
      items = res.data;
      total = res.pagination?.total ?? res.data.length;
      totalPages = Math.max(1, res.pagination?.totalPages ?? 1);
    } else {
      items = $watchHistoryStore;
      total = items.length;
      totalPages = 1;
    }
    loading = false;
  }

  async function handleRemove(videoId: number) {
    items = items.filter((i) => i.videoId !== videoId);
    total = Math.max(0, total - 1);
    await watchHistoryStore.remove(videoId);
  }

  function handlePageChange(newPage: number) {
    page = newPage;
    loadContinueWatching();
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  onMount(() => {
    loadContinueWatching();
  });
</script>

<div class="max-w-7xl mx-auto py-2 sm:py-4">
  <div class="flex flex-wrap items-center justify-between gap-4 mb-8">
    <div>
      <h1 class="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
        <PlayCircle class="w-7 h-7 text-indigo-400" />
        <span>Continue Watching</span>
      </h1>
      <p class="text-xs sm:text-sm text-slate-400 mt-1">
        {total} active or paused video{total === 1 ? '' : 's'} — resume right where you left off.
      </p>
    </div>
  </div>

  {#if loading}
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      {#each Array(4) as _}
        <div class="aspect-video rounded-2xl bg-[#111923] animate-pulse border border-white/[0.06]"></div>
      {/each}
    </div>
  {:else if items.length > 0}
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      {#each items as item (item.videoId)}
        {@const pct = Math.min(100, Math.max(0, item.progress || 0))}
        <article class="group flex flex-col bg-[#111923] rounded-2xl overflow-hidden border border-white/[0.08] hover:border-indigo-400/50 transition-all shadow-sm">
          <!-- Thumbnail + Progress Bar -->
          <a href={`/watch/${item.videoId}`} target="nexify_player" class="relative aspect-video bg-[#0d141f] overflow-hidden block">
            <img
              src={item.video.thumbnailUrl || FALLBACK_THUMB}
              alt={item.video.title}
              loading="lazy"
              decoding="async"
              class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/30"></div>

            <!-- Status Badge -->
            <div class="absolute top-2.5 left-2.5 flex items-center gap-1.5">
              <span
                class={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide backdrop-blur-md border ${
                  item.status === 'playing'
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30'
                    : 'bg-amber-500/20 text-amber-200 border-amber-400/30'
                }`}
              >
                {#if item.status === 'playing'}
                  <PlayCircle class="w-3 h-3" />
                  <span>Playing</span>
                {:else}
                  <PauseCircle class="w-3 h-3" />
                  <span>Paused</span>
                {/if}
              </span>
            </div>

            <!-- Time Overlay -->
            <div class="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] font-mono text-slate-200">
              <span>
                {item.duration > 0
                  ? `${formatDuration(item.currentTime)} / ${formatDuration(item.duration)}`
                  : item.currentTime > 0
                    ? `At ${formatDuration(item.currentTime)}`
                    : item.video.provider}
              </span>
              {#if pct > 0}
                <span class="text-indigo-300 font-semibold">{Math.round(pct)}%</span>
              {/if}
            </div>

            <!-- Progress Bar -->
            <div class="absolute bottom-0 inset-x-0 h-1 bg-white/15">
              <div
                class="h-full bg-indigo-500 transition-all"
                style={`width: ${pct > 0 ? pct : 5}%`}
              ></div>
            </div>
          </a>

          <!-- Card Body -->
          <div class="p-3.5 flex flex-col flex-1 justify-between gap-3">
            <div>
              <a
                href={`/watch/${item.videoId}`}
                target="nexify_player"
                class="text-sm font-semibold text-slate-100 line-clamp-2 hover:text-indigo-300 transition-colors"
              >
                {item.video.title}
              </a>
              <div class="flex items-center gap-2 text-[11px] text-slate-400 mt-1.5">
                <Clock class="w-3 h-3 text-slate-500" />
                <span>{formatLastWatched(item.lastWatchedAt)}</span>
                <span>•</span>
                <span class="truncate">{item.video.provider}</span>
              </div>
            </div>

            <div class="flex items-center gap-2 pt-2 border-t border-white/[0.06]">
              <a
                href={item.currentTime > 2 ? `/watch/${item.videoId}?t=${Math.floor(item.currentTime)}` : `/watch/${item.videoId}`}
                target="nexify_player"
                onclick={(e) => {
                  e.preventDefault();
                  openInPlayerTab(item.video, item.currentTime);
                }}
                class="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-all shadow-accent-glow"
              >
                <Play class="w-3.5 h-3.5 fill-current" />
                <span>Resume</span>
              </a>

              <button
                type="button"
                onclick={() => handleRemove(item.videoId)}
                aria-label={`Remove ${item.video.title} from history`}
                class="p-2 rounded-xl bg-white/5 hover:bg-rose-500/15 text-slate-400 hover:text-rose-300 border border-white/10 hover:border-rose-500/30 transition-all"
              >
                <Trash2 class="w-4 h-4" />
              </button>
            </div>
          </div>
        </article>
      {/each}
    </div>

    {#if totalPages > 1}
      <div class="mt-8">
        <Pagination currentPage={page} {totalPages} onPageChange={handlePageChange} />
      </div>
    {/if}
  {:else}
    <div class="glass-panel rounded-2xl p-12 text-center my-8">
      <PlayCircle class="w-12 h-12 text-slate-600 mx-auto mb-3" />
      <h3 class="text-lg font-bold text-white mb-2">No unfinished videos</h3>
      <p class="text-sm text-slate-400 max-w-sm mx-auto mb-6">
        Videos you start watching will appear here so you can resume from your exact playback position.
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
