<script lang="ts">
  import '../app.css';
  import Sidebar from '$lib/components/Sidebar.svelte';
  import TopBar from '$lib/components/TopBar.svelte';

  let { children } = $props<{ children: any }>();
</script>

<div class="flex min-h-screen bg-[#090e15] text-slate-100 font-sans selection:bg-nexify-teal selection:text-black">
  <!-- Left Navigation Sidebar -->
  <div class="hidden md:flex shrink-0">
    <Sidebar />
  </div>

  <!-- Right Application Shell -->
  <div class="flex-1 flex flex-col min-w-0 bg-[#0c121b] overflow-y-auto min-h-screen">
    <TopBar />
    <main class="flex-1 px-8 pb-16">
      {@render children()}
    </main>
  </div>
</div>
