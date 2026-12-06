<script lang="ts">
  import '../app.css';
  import { onMount, type Snippet } from 'svelte';
  import Sidebar from '$lib/components/Sidebar.svelte';
  import TopBar from '$lib/components/TopBar.svelte';
  import MobileBottomNav from '$lib/components/MobileBottomNav.svelte';
  import { favoritesStore, historyStore, toastStore } from '$lib/stores/storage';

  let { children }: { children: Snippet } = $props();

  onMount(() => {
    favoritesStore.init();
    historyStore.init();
  });
</script>

<div class="flex min-h-screen bg-[#090e15] text-slate-100 font-sans selection:bg-indigo-500 selection:text-white">
  <!-- Desktop Navigation Sidebar -->
  <div class="hidden md:flex shrink-0">
    <Sidebar />
  </div>

  <!-- Main Application Shell -->
  <div class="flex-1 flex flex-col min-w-0 bg-[#0c121b] min-h-screen">
    <TopBar />
    <main class="flex-1 px-4 sm:px-6 md:px-8 pt-4 pb-24 md:pb-16">
      {@render children()}
    </main>
  </div>

  <!-- Mobile Fixed Bottom Tab Bar -->
  <MobileBottomNav />

  <!-- Favorite Feedback Toast -->
  {#if $toastStore}
    <div
      role="status"
      aria-live="polite"
      class={`fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium shadow-lg backdrop-blur-md border transition-all ${
        $toastStore.kind === 'error'
          ? 'bg-rose-950/90 text-rose-200 border-rose-500/40'
          : $toastStore.kind === 'info'
          ? 'bg-slate-900/95 text-slate-200 border-white/15'
          : 'bg-indigo-950/95 text-indigo-100 border-indigo-400/40'
      }`}
    >
      {$toastStore.text}
    </div>
  {/if}
</div>
