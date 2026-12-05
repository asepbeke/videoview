<script lang="ts">
  import { goto } from '$app/navigation';
  import { Search, X } from 'lucide-svelte';

  let searchQuery = $state('');

  function handleSearch(e: SubmitEvent) {
    e.preventDefault();
    const q = searchQuery.trim();
    if (q) {
      goto(`/library?search=${encodeURIComponent(q)}`);
    } else {
      goto('/library');
    }
  }
</script>

<header class="h-16 md:h-20 px-4 sm:px-6 md:px-8 flex items-center justify-between gap-3 sm:gap-4 shrink-0 z-20 border-b border-white/[0.04]">
  <!-- Mobile Brand Mark -->
  <a
    href="/"
    class="flex md:hidden items-center gap-2 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 rounded-lg"
    aria-label="Nexify Home"
  >
    <svg viewBox="0 0 32 32" fill="none" class="w-7 h-7">
      <path d="M6 8L16 3L26 8V24L16 29L6 24V8Z" stroke="#6366f1" stroke-width="2.5" stroke-linejoin="round" />
      <path d="M11 12L21 20M11 20V12M21 20V12" stroke="#818cf8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
    <span class="text-lg font-bold tracking-tight text-white">Nexify</span>
  </a>

  <!-- Responsive Search Bar -->
  <form onsubmit={handleSearch} class="relative flex-1 min-w-0 max-w-xl" role="search">
    <Search class="w-4 h-4 absolute left-3.5 sm:left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
    <input
      type="search"
      bind:value={searchQuery}
      placeholder="Search videos, curators..."
      aria-label="Search videos"
      class="w-full bg-[#111923] border border-white/10 rounded-xl sm:rounded-2xl pl-9 sm:pl-11 pr-9 py-2 sm:py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/25 transition-all"
    />
    {#if searchQuery}
      <button
        type="button"
        onclick={() => (searchQuery = '')}
        aria-label="Clear search"
        class="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
      >
        <X class="w-3.5 h-3.5" />
      </button>
    {/if}
  </form>
</header>
