<script lang="ts">
  import '../app.css';
  import { onMount, type Snippet } from 'svelte';
  import Sidebar from '$lib/components/Sidebar.svelte';
  import TopBar from '$lib/components/TopBar.svelte';
  import MobileBottomNav from '$lib/components/MobileBottomNav.svelte';
  import { favoritesStore, historyStore } from '$lib/stores/storage';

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
</div>
