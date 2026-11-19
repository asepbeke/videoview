<script lang="ts">
  import { onMount } from 'svelte';
  import { Film, Search, Bookmark, History, BarChart2, Compass, Menu, X, Sparkles } from 'lucide-svelte';
  import { favoritesStore, historyStore } from '$lib/stores/storage';

  let searchTerm = $state('');
  let mobileMenuOpen = $state(false);

  onMount(() => {
    favoritesStore.init();
    historyStore.init();
  });

  function handleSearch(e: SubmitEvent) {
    e.preventDefault();
    if (searchTerm.trim()) {
      window.location.href = `/library?search=${encodeURIComponent(searchTerm.trim())}`;
    }
  }
</script>

<nav class="sticky top-0 z-50 glass-nav transition-all duration-200">
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    <div class="flex items-center justify-between h-16 gap-4">
      
      <!-- Brand Logo -->
      <a href="/" class="flex items-center gap-3 group select-none shrink-0">
        <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center shadow-glow group-hover:scale-105 transition-transform duration-200">
          <Film class="w-5 h-5 text-white" />
        </div>
        <div class="flex flex-col">
          <span class="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-200 to-indigo-300 bg-clip-text text-transparent">
            CineLib
          </span>
          <span class="text-[10px] uppercase tracking-widest text-indigo-400 font-semibold -mt-1 flex items-center gap-1">
            SvelteKit 5 <Sparkles class="w-2.5 h-2.5 inline" />
          </span>
        </div>
      </a>

      <!-- Desktop Navigation Links -->
      <div class="hidden md:flex items-center gap-1">
        <a href="/" class="flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-all">
          <Compass class="w-4 h-4" />
          <span>Discover</span>
        </a>
        <a href="/library" class="flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-all">
          <Film class="w-4 h-4" />
          <span>Library</span>
        </a>
        <a href="/favorites" class="flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-all">
          <Bookmark class="w-4 h-4" />
          <span>Favorites</span>
          {#if $favoritesStore.length > 0}
            <span class="text-[10px] px-1.5 py-0.2 rounded-full bg-indigo-500/20 text-indigo-300 font-mono">
              {$favoritesStore.length}
            </span>
          {/if}
        </a>
        <a href="/history" class="flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-all">
          <History class="w-4 h-4" />
          <span>History</span>
          {#if $historyStore.length > 0}
            <span class="text-[10px] px-1.5 py-0.2 rounded-full bg-indigo-500/20 text-indigo-300 font-mono">
              {$historyStore.length}
            </span>
          {/if}
        </a>
        <a href="/stats" class="flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-all">
          <BarChart2 class="w-4 h-4" />
          <span>Analytics</span>
        </a>
      </div>

      <!-- Quick Search Bar -->
      <form onsubmit={handleSearch} class="hidden sm:flex items-center relative max-w-xs w-full">
        <Search class="w-4 h-4 absolute left-3.5 text-slate-400 pointer-events-none" />
        <input
          type="text"
          bind:value={searchTerm}
          placeholder="Search 11,000+ videos..."
          class="w-full bg-slate-900/80 border border-white/10 rounded-full pl-9 pr-4 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 transition-all"
        />
      </form>

      <!-- Mobile Menu Button -->
      <div class="flex md:hidden">
        <button
          onclick={() => mobileMenuOpen = !mobileMenuOpen}
          class="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
          aria-label="Toggle Menu"
        >
          {#if mobileMenuOpen}
            <X class="w-6 h-6" />
          {:else}
            <Menu class="w-6 h-6" />
          {/if}
        </button>
      </div>

    </div>
  </div>

  <!-- Mobile Drawer -->
  {#if mobileMenuOpen}
    <div class="md:hidden glass-panel border-t border-white/10 px-4 pt-3 pb-5 space-y-3">
      <form onsubmit={handleSearch} class="relative w-full">
        <Search class="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
        <input
          type="text"
          bind:value={searchTerm}
          placeholder="Search 11,000+ videos..."
          class="w-full bg-slate-900 border border-white/10 rounded-lg pl-9 pr-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
        />
      </form>
      <div class="flex flex-col gap-1">
        <a href="/" class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:bg-white/5">
          <Compass class="w-4 h-4" />
          <span>Discover</span>
        </a>
        <a href="/library" class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:bg-white/5">
          <Film class="w-4 h-4" />
          <span>Library</span>
        </a>
        <a href="/favorites" class="flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:bg-white/5">
          <div class="flex items-center gap-3">
            <Bookmark class="w-4 h-4" />
            <span>Favorites</span>
          </div>
          {#if $favoritesStore.length > 0}
            <span class="text-xs px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-mono">
              {$favoritesStore.length}
            </span>
          {/if}
        </a>
        <a href="/history" class="flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:bg-white/5">
          <div class="flex items-center gap-3">
            <History class="w-4 h-4" />
            <span>History</span>
          </div>
          {#if $historyStore.length > 0}
            <span class="text-xs px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-mono">
              {$historyStore.length}
            </span>
          {/if}
        </a>
        <a href="/stats" class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:bg-white/5">
          <BarChart2 class="w-4 h-4" />
          <span>Analytics</span>
        </a>
      </div>
    </div>
  {/if}
</nav>
