<script lang="ts">
  import { Plus, X, RotateCcw, Pause, PanelLeftClose, RefreshCw } from 'lucide-svelte';
  import type { PlaybackSessionItem } from '$lib/api/client';

  let {
    tabs = [],
    activeSessionId = null,
    lastClosedTab = null,
    recentlyAddedSessionId = null,
    onSelectTab,
    onCloseTab,
    onReloadTab,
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
    onReopenClosed: () => void;
    onHide: () => void;
  } = $props();

  function progressPercent(tab: PlaybackSessionItem): number {
    if (!tab.duration || tab.duration <= 0) return 0;
    return Math.min(100, Math.max(0, (tab.currentTime / tab.duration) * 100));
  }
</script>

<aside
  class="w-full lg:w-72 shrink-0 flex flex-col bg-[#0b1018]/95 border border-white/[0.08] rounded-2xl backdrop-blur-md overflow-hidden lg:sticky lg:top-3 lg:max-h-[calc(100vh-1.5rem)]"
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
          class="p-1.5 rounded-lg text-slate-400 hover:text-indigo-300 hover:bg-white/10 transition-colors"
        >
          <RotateCcw class="w-3.5 h-3.5" />
        </button>
      {/if}

      <a
        href="/library"
        title="Open new video from Gallery"
        aria-label="Open new video tab"
        class="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-indigo-600/30 transition-all"
      >
        <Plus class="w-4 h-4" />
      </a>

      <button
        type="button"
        onclick={onHide}
        title="Hide tab list"
        aria-label="Hide tab list"
        class="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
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
        class={`group relative flex items-center gap-2.5 p-2 rounded-xl cursor-pointer select-none transition-all duration-300 overflow-hidden ${
          isJustAdded
            ? 'bg-emerald-500/20 text-white border border-emerald-400/70 shadow-[0_0_20px_rgba(16,185,129,0.35)] scale-[1.02]'
            : isActive
              ? 'bg-[#172030] text-white border border-indigo-400/40 shadow-[0_0_14px_rgba(99,102,241,0.18)]'
              : 'bg-white/[0.02] text-slate-400 hover:text-slate-200 hover:bg-white/[0.06] border border-transparent'
        }`}
      >
        <!-- Thumbnail -->
        <div class="relative w-14 h-9 rounded-lg overflow-hidden bg-black/60 shrink-0">
          {#if tab.video.thumbnailUrl}
            <img src={tab.video.thumbnailUrl} alt="" loading="lazy" class="w-full h-full object-cover" />
          {/if}
          {#if tab.status === 'playing'}
            <span class="absolute top-1 left-1 w-2 h-2 rounded-full bg-emerald-400 animate-pulse" title="Playing"></span>
          {/if}
        </div>

        <!-- Title & Meta -->
        <div class="flex-1 min-w-0">
          <p class="text-xs font-semibold line-clamp-1" title={tab.video.title}>
            {tab.video.title}
          </p>
          <div class="flex items-center gap-1.5 text-[10px] text-slate-400 mt-0.5">
            {#if tab.status === 'playing'}
              <span class="text-emerald-400 font-medium">Playing</span>
            {:else}
              <Pause class="w-2.5 h-2.5 text-slate-500" />
              <span>Paused</span>
            {/if}
            <span>•</span>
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
              class="p-1 rounded-lg text-slate-500 hover:text-indigo-300 hover:bg-white/10 transition-colors"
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
            class="p-1 rounded-lg text-slate-500 hover:text-white hover:bg-white/10 transition-colors"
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
