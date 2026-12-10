<script lang="ts">
  import '../app.css';
  import { page } from '$app/stores';
  import { onMount, type Snippet } from 'svelte';
  import Sidebar from '$lib/components/Sidebar.svelte';
  import TopBar from '$lib/components/TopBar.svelte';
  import MobileBottomNav from '$lib/components/MobileBottomNav.svelte';
  import { favoritesStore, historyStore, toastStore, watchHistoryStore } from '$lib/stores/storage';

  let { children }: { children: Snippet } = $props();
  let isWatchPage = $derived($page.url.pathname.startsWith('/watch'));

  onMount(() => {
    favoritesStore.init();
    historyStore.init();
    watchHistoryStore.init();
  });
</script>

<div class="flex min-h-screen bg-transparent text-slate-100 font-sans selection:bg-violet-500 selection:text-white">
  {#if !isWatchPage}
    <!-- Desktop Navigation Sidebar -->
    <div class="hidden md:flex shrink-0">
      <Sidebar />
    </div>
  {/if}

  <!-- Main Application Shell -->
  <div class="flex-1 flex flex-col min-w-0 bg-transparent min-h-screen">
    {#if !isWatchPage}
      <TopBar />
    {/if}
    <main class={`flex-1 ${isWatchPage ? 'px-3 sm:px-5 py-3 pb-10' : 'px-4 sm:px-6 md:px-8 pt-4 pb-24 md:pb-16'}`}>
      {@render children()}
    </main>
  </div>

  {#if !isWatchPage}
    <!-- Mobile Fixed Bottom Tab Bar -->
    <MobileBottomNav />
  {/if}

  <!-- Favorite Feedback Toast -->
  {#if $toastStore}
    <div
      role="status"
      aria-live="polite"
      class={`fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50 px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium glass-deep shadow-2xl transition-all ${
        $toastStore.kind === 'error'
          ? 'bg-rose-950/90 text-rose-200 border-rose-500/40'
          : $toastStore.kind === 'info'
          ? 'bg-[#101629]/85 text-slate-100 border-white/15'
          : 'bg-indigo-950/95 text-indigo-100 border-indigo-400/40'
      }`}
    >
      {$toastStore.text}
    </div>
  {/if}
</div>
