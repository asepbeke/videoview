<script lang="ts">
  import { page } from '$app/stores';
  import { Home, LayoutGrid, Heart, History, BarChart2, Clock, Shield, PlayCircle } from 'lucide-svelte';
  import { favoritesStore, historyStore, watchHistoryStore } from '$lib/stores/storage';

  let currentPath = $derived($page.url.pathname);
  let currentSort = $derived($page.url.searchParams.get('sort') || '');

  const mainNav = [
    { label: 'Home', href: '/', icon: Home },
    { label: 'Gallery', href: '/library', icon: LayoutGrid },
    { label: 'Continue Watching', href: '/continue-watching', icon: PlayCircle },
    { label: 'Favorites', href: '/favorites', icon: Heart },
  ];

  const libraryNav = [
    { label: 'Recently Added', href: '/library?sort=newest', icon: Clock },
    { label: 'Watch History', href: '/history', icon: History },
  ];
</script>

<aside class="w-64 bg-sidebar border-r border-white/[0.06] flex flex-col justify-between shrink-0 select-none min-h-screen p-6">
  <div>
    <!-- Brand Logo: Nexify -->
    <a
      href="/"
      class="flex items-center gap-3 mb-10 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 rounded-xl"
    >
      <div class="relative w-8 h-8 flex items-center justify-center">
        <svg viewBox="0 0 32 32" fill="none" class="w-8 h-8 drop-shadow-[0_0_12px_rgba(99,102,241,0.55)]">
          <path d="M6 8L16 3L26 8V24L16 29L6 24V8Z" stroke="#6366f1" stroke-width="2.5" stroke-linejoin="round" />
          <path d="M11 12L21 20M11 20V12M21 20V12" stroke="#818cf8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </div>
      <span class="text-2xl font-bold tracking-tight text-white font-sans">
        Nexify
      </span>
    </a>

    <!-- Main Navigation -->
    <div class="mb-8">
      <p class="px-4 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
        Discover
      </p>
      <nav class="space-y-1.5" aria-label="Main Navigation">
        {#each mainNav as item}
          {@const Icon = item.icon}
          {@const isActive =
            item.href === '/'
              ? currentPath === '/'
              : item.href === '/library'
                ? currentPath === '/library' && currentSort !== 'newest'
                : currentPath.startsWith(item.href)}
          <a
            href={item.href}
            aria-current={isActive ? 'page' : undefined}
            class={`flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
              isActive
                ? 'bg-indigo-500/15 text-indigo-300 font-semibold border border-indigo-500/30 shadow-[inset_0_1px_1px_rgba(255,255,255,0.06)]'
                : 'text-slate-400 hover:text-slate-100 hover:bg-white/5 border border-transparent'
            }`}
          >
            <span class="flex items-center gap-3.5">
              <Icon class={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-slate-400'}`} />
              <span>{item.label}</span>
            </span>
            {#if item.label === 'Favorites' && $favoritesStore.length > 0}
              <span class="text-[11px] px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-mono">
                {$favoritesStore.length}
              </span>
            {:else if item.label === 'Continue Watching' && $watchHistoryStore.length > 0}
              <span class="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono">
                {$watchHistoryStore.length}
              </span>
            {/if}
          </a>
        {/each}
      </nav>
    </div>

    <!-- Library Collection -->
    <div>
      <p class="px-4 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
        Library
      </p>
      <nav class="space-y-1.5" aria-label="Library Navigation">
        {#each libraryNav as item}
          {@const Icon = item.icon}
          {@const isActive =
            item.href.includes('sort=newest')
              ? currentPath === '/library' && currentSort === 'newest'
              : currentPath.startsWith(item.href)}
          <a
            href={item.href}
            aria-current={isActive ? 'page' : undefined}
            class={`flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
              isActive
                ? 'bg-indigo-500/15 text-indigo-300 font-semibold border border-indigo-500/30'
                : 'text-slate-400 hover:text-slate-100 hover:bg-white/5 border border-transparent'
            }`}
          >
            <span class="flex items-center gap-3.5">
              <Icon class={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-slate-400'}`} />
              <span>{item.label}</span>
            </span>
            {#if item.label === 'Watch History' && $historyStore.length > 0}
              <span class="text-[11px] px-2 py-0.5 rounded-full bg-white/10 text-slate-300 font-mono">
                {$historyStore.length}
              </span>
            {/if}
          </a>
        {/each}
      </nav>
    </div>
  </div>

  <!-- Bottom: Adblock & Analytics -->
  <div class="pt-6 border-t border-white/[0.06] space-y-1.5">
    <a
      href="/adblock"
      aria-current={currentPath.startsWith('/adblock') ? 'page' : undefined}
      class={`flex items-center gap-3.5 px-4 py-2.5 rounded-xl text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
        currentPath.startsWith('/adblock')
          ? 'bg-indigo-500/15 text-indigo-300 font-semibold border border-indigo-500/30'
          : 'text-slate-400 hover:text-slate-100 hover:bg-white/5 border border-transparent'
      }`}
    >
      <Shield class={`w-4 h-4 ${currentPath.startsWith('/adblock') ? 'text-indigo-400' : 'text-slate-400'}`} />
      <span>Adblock Rules</span>
    </a>

    <a
      href="/stats"
      aria-current={currentPath.startsWith('/stats') ? 'page' : undefined}
      class={`flex items-center gap-3.5 px-4 py-2.5 rounded-xl text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
        currentPath.startsWith('/stats')
          ? 'bg-indigo-500/15 text-indigo-300 font-semibold border border-indigo-500/30'
          : 'text-slate-400 hover:text-slate-100 hover:bg-white/5 border border-transparent'
      }`}
    >
      <BarChart2 class={`w-4 h-4 ${currentPath.startsWith('/stats') ? 'text-indigo-400' : 'text-slate-400'}`} />
      <span>Analytics</span>
    </a>
  </div>
</aside>
