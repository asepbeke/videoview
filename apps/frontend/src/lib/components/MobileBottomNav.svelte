<script lang="ts">
  import { page } from '$app/stores';
  import { Home, LayoutGrid, Heart, Search, PlayCircle } from 'lucide-svelte';
  import { favoritesStore, watchHistoryStore } from '$lib/stores/storage';

  let currentPath = $derived($page.url.pathname);
  let hasSearchFocus = $derived($page.url.searchParams.get('focus') === 'search');

  const tabs = [
    { label: 'Home', href: '/', icon: Home, match: (p: string) => p === '/' },
    { label: 'Gallery', href: '/library', icon: LayoutGrid, match: (p: string, s: boolean) => p.startsWith('/library') && !s },
    { label: 'Continue', href: '/continue-watching', icon: PlayCircle, match: (p: string) => p.startsWith('/continue-watching') },
    { label: 'Favorites', href: '/favorites', icon: Heart, match: (p: string) => p.startsWith('/favorites') },
    { label: 'Search', href: '/library?focus=search', icon: Search, match: (p: string, s: boolean) => p.startsWith('/library') && s }
  ];
</script>

<nav
  aria-label="Mobile Navigation"
  class="md:hidden fixed bottom-3 inset-x-3 z-50 glass-nav rounded-[28px] pb-[env(safe-area-inset-bottom)]"
>
  <div class="grid grid-cols-5 h-16 max-w-lg mx-auto px-1">
    {#each tabs as tab}
      {@const Icon = tab.icon}
      {@const isActive = tab.match(currentPath, hasSearchFocus)}
      <a
        href={tab.href}
        aria-current={isActive ? 'page' : undefined}
        class={`relative flex flex-col items-center justify-center gap-1 rounded-full text-[11px] font-medium transition-all min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
          isActive
            ? 'text-violet-300 font-semibold'
            : 'text-slate-400 hover:text-slate-200'
        }`}
      >
        <div class="relative">
          <Icon class={`w-5 h-5 ${isActive ? 'text-indigo-400' : ''}`} />
          {#if tab.label === 'Favorites' && $favoritesStore.length > 0}
            <span class="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-indigo-500 text-white text-[9px] font-bold flex items-center justify-center">
              {$favoritesStore.length > 99 ? '99+' : $favoritesStore.length}
            </span>
          {:else if tab.label === 'Continue' && $watchHistoryStore.length > 0}
            <span class="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-emerald-500 text-white text-[9px] font-bold flex items-center justify-center">
              {$watchHistoryStore.length > 99 ? '99+' : $watchHistoryStore.length}
            </span>
          {/if}
        </div>
        <span>{tab.label}</span>
        {#if isActive}
          <span class="absolute top-0 w-8 h-0.5 rounded-full bg-gradient-to-r from-violet-400 to-sky-400"></span>
        {/if}
      </a>
    {/each}
  </div>
</nav>
