<script lang="ts">
  import { Plus, X, RotateCcw, Volume2, VolumeX, PanelLeftClose, RefreshCw } from 'lucide-svelte';
  import type { PlaybackSessionItem } from '$lib/api/client';

  let {
    tabs = [],
    activeSessionId = null,
    lastClosedTab = null,
    recentlyAddedSessionId = null,
    onSelectTab,
    onCloseTab,
    onReloadTab,
    onToggleTabStatus,
    onReopenClosed,
    onHide
  }: {
    tabs: PlaybackSessionItem[];
    activeSessionId: string | null;
    lastClosedTab: PlaybackSessionItem | null;
    recentlyAddedSessionId?: string | null;
    onSelectTab: (tab: PlaybackSessionItem) => void;
    onCloseTab: (sessionId: string) => void;
    onReloadTab?: (sessionId: string) => void;
    onToggleTabStatus?: (tab: PlaybackSessionItem) => void;
    onReopenClosed: () => void;
    onHide: () => void;
  } = $props();

  function progressPercent(tab: PlaybackSessionItem): number {
    if (!tab.duration || tab.duration <= 0) return 0;
    return Math.min(100, Math.max(0, (tab.currentTime / tab.duration) * 100));
  }
</script>

<aside
  class="w-full lg:w-72 shrink-0 flex flex-col glass-panel rounded-[28px] overflow-hidden lg:sticky lg:top-3 lg:max-h-[calc(100vh-1.5rem)]"
  aria-label="Open Video Tabs"
>
  <!-- Panel Header -->
  <div class="flex items-center justify-between gap-2 px-3.5 py-3 border-b border-white/[0.08]">
    <div class="flex items-center gap-2 min-w-0">
      <span class="text-xs font-bold uppercase tracking-wider text-slate-200 truncate">
        Video Tabs
      </span>
      <span class="text-[11px] px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-mono">
        {tabs.length}
      </span>
    </div>

    <div class="flex items-center gap-1 shrink-0">
      {#if lastClosedTab}
        <button
          type="button"
          onclick={onReopenClosed}
          title={`Reopen ${lastClosedTab.video.title}`}
          aria-label="Reopen last closed tab"
          class="p-1.5 rounded-full text-slate-400 hover:text-violet-300 hover:bg-white/10 transition-colors"
        >
          <RotateCcw class="w-3.5 h-3.5" />
        </button>
      {/if}

      <a
        href="/library"
        title="Open new video from Gallery"
        aria-label="Open new video tab"
        class="p-1.5 rounded-full text-slate-300 hover:text-white hover:bg-violet-500/25 transition-all"
      >
        <Plus class="w-4 h-4" />
      </a>

      <button
        type="button"
        onclick={onHide}
        title="Hide tab list"
        aria-label="Hide tab list"
        class="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
      >
        <PanelLeftClose class="w-4 h-4" />
      </button>
    </div>
  </div>

  <!-- Vertical Tab List -->
  <div class="flex-1 overflow-y-auto p-2 space-y-1.5" role="tablist" aria-label="Open video tabs">
    {#each tabs as tab (tab.sessionId)}
      {@const isActive = tab.sessionId === activeSessionId}
      {@const isJustAdded = tab.sessionId === recentlyAddedSessionId}
      {@const pct = progressPercent(tab)}
      <div
        role="tab"
        aria-selected={isActive}
        tabindex={isActive ? 0 : -1}
        onclick={() => onSelectTab(tab)}
        onkeydown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelectTab(tab);
          }
        }}
        class={`group relative flex items-center gap-2.5 p-2.5 rounded-[20px] cursor-pointer select-none transition-all duration-300 overflow-hidden ${
          isJustAdded
            ? 'bg-emerald-400/25 text-white border border-emerald-300/75 shadow-[0_0_24px_rgba(16,185,129,0.35)] scale-[1.02]'
            : isActive
              ? 'bg-white/25 text-white border border-white/55 shadow-[0_8px_24px_rgba(124,58,237,0.28),inset_0_1px_1px_rgba(255,255,255,0.45)]'
              : 'bg-white/[0.08] text-white/80 hover:text-white hover:bg-white/[0.16] border border-white/15'
        }`}
      >
        <!-- Thumbnail -->
        <div class={`relative w-14 h-9 rounded-[14px] overflow-hidden bg-black/50 shrink-0 ${tab.status === 'playing' ? 'ring-2 ring-emerald-400/75' : 'ring-1 ring-white/20'}`}>
          {#if tab.video.thumbnailUrl}
            <img src={tab.video.thumbnailUrl} alt="" loading="lazy" class="w-full h-full object-cover" />
          {/if}
          {#if tab.status === 'playing'}
            <span class="absolute top-1 left-1 w-4 h-4 rounded-full bg-emerald-500/90 text-white flex items-center justify-center shadow-[0_0_10px_rgba(16,185,129,0.75)]" title="Playing (Suara aktif)">
              <Volume2 class="w-2.5 h-2.5 animate-pulse" />
            </span>
          {:else}
            <span class="absolute top-1 left-1 w-4 h-4 rounded-full bg-amber-500/85 text-white flex items-center justify-center shadow-sm" title="Paused">
              <VolumeX class="w-2.5 h-2.5" />
            </span>
          {/if}
        </div>

        <!-- Title & Meta -->
        <div class="flex-1 min-w-0">
          <p class="text-xs font-semibold text-white line-clamp-1" title={tab.video.title}>
            {tab.video.title}
          </p>
          <div class="flex items-center gap-1.5 text-[10px] text-white/75 mt-1">
            {#if tab.status === 'playing'}
              <button
                type="button"
                onclick={(e) => {
                  e.stopPropagation();
                  onToggleTabStatus?.(tab);
                }}
                title="Klik untuk ubah ke Paused"
                class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/25 hover:bg-emerald-500/40 border border-emerald-300/60 text-emerald-100 font-semibold transition-all"
              >
                <Volume2 class="w-3 h-3 text-emerald-200 animate-pulse" />
                <span>Playing</span>
              </button>
            {:else}
              <button
                type="button"
                onclick={(e) => {
                  e.stopPropagation();
                  onToggleTabStatus?.(tab);
                }}
                title="Klik untuk ubah ke Playing"
                class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/20 hover:bg-amber-500/35 border border-amber-300/45 text-amber-100 font-medium transition-all"
              >
                <VolumeX class="w-3 h-3" />
                <span>Paused</span>
              </button>
            {/if}
            <span class="truncate">{tab.video.provider}</span>
          </div>
        </div>

        <!-- Reload & Close Buttons -->
        <div class="flex items-center gap-0.5 shrink-0">
          {#if onReloadTab}
            <button
              type="button"
              onclick={(e) => {
                e.stopPropagation();
                onReloadTab(tab.sessionId);
              }}
              title={`Reload ${tab.video.title}`}
              aria-label={`Reload tab ${tab.video.title}`}
              class="p-1 rounded-full text-white/70 hover:text-white hover:bg-white/15 transition-colors"
            >
              <RefreshCw class="w-3 h-3" />
            </button>
          {/if}

          <button
            type="button"
            onclick={(e) => {
              e.stopPropagation();
              onCloseTab(tab.sessionId);
            }}
            aria-label={`Close tab ${tab.video.title}`}
            class="p-1 rounded-full text-white/70 hover:text-white hover:bg-white/15 transition-colors"
          >
            <X class="w-3.5 h-3.5" />
          </button>
        </div>

        <!-- Mini Progress Bar -->
        {#if pct > 0}
          <div class="absolute bottom-0 inset-x-0 h-0.5 bg-white/10">
            <div class="h-full bg-indigo-400" style={`width: ${pct}%`}></div>
          </div>
        {/if}
      </div>
    {/each}
  </div>
</aside>
