<script lang="ts">
  import '../app.css';
  import Navbar from '$lib/components/Navbar.svelte';

  let { children } = $props<{ children: any }>();
</script>

<div class="min-h-screen bg-[#07090e] text-slate-100 flex flex-col font-sans">
  <Navbar />
  <main class="flex-1">
    {@render children()}
  </main>
  <footer class="border-t border-white/5 py-8 mt-16 bg-surface/50 text-center text-xs text-slate-500">
    <div class="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
      <div class="flex items-center gap-2">
        <span class="font-bold text-slate-400">CineLib Video Library</span>
        <span>•</span>
        <span>SvelteKit 5 + Next.js Route Handlers + SQLite 3</span>
      </div>
      <div class="flex items-center gap-4 text-slate-400">
        <a href="/" class="hover:text-white">Discover</a>
        <a href="/library" class="hover:text-white">Catalog</a>
        <a href="/stats" class="hover:text-white">Analytics</a>
      </div>
    </div>
  </footer>
</div>
