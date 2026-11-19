<script lang="ts">
  import { Search, Bell } from 'lucide-svelte';

  let searchQuery = $state('');

  function handleSearch(e: SubmitEvent) {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/library?search=${encodeURIComponent(searchQuery.trim())}`;
    }
  }
</script>

<header class="h-20 px-8 flex items-center justify-between gap-6 shrink-0 z-20">
  <!-- Search Bar -->
  <form onsubmit={handleSearch} class="relative flex-1 max-w-xl">
    <Search class="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
    <input
      type="text"
      bind:value={searchQuery}
      placeholder="Search for films, directors, or actors..."
      class="w-full bg-[#111923] border border-white/5 rounded-2xl pl-11 pr-5 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-nexify-teal/40 focus:ring-1 focus:ring-nexify-teal/30 transition-all"
    />
  </form>

  <!-- Right Actions: Notifications & Profile -->
  <div class="flex items-center gap-5 shrink-0">
    <!-- Notification Bell -->
    <button
      class="w-11 h-11 rounded-2xl bg-[#111923] border border-white/5 flex items-center justify-center text-slate-300 hover:text-white hover:border-white/10 transition-all relative"
      aria-label="Notifications"
    >
      <Bell class="w-4 h-4 text-slate-300" />
      <span class="w-2 h-2 rounded-full bg-nexify-teal absolute top-3 right-3 shadow-[0_0_8px_#00e5b0]"></span>
    </button>

    <!-- Profile Badge -->
    <div class="flex items-center gap-3.5 pl-2 py-1 pr-3 rounded-2xl bg-[#111923]/60 border border-white/5 select-none">
      <div class="w-10 h-10 rounded-xl overflow-hidden bg-gradient-to-tr from-cyan-600 to-indigo-600 shrink-0 border border-white/10">
        <img
          src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80"
          alt="Noah Bennett"
          class="w-full h-full object-cover"
        />
      </div>
      <div class="flex flex-col text-left">
        <span class="text-sm font-semibold text-white leading-tight">Noah Bennett</span>
        <span class="text-[11px] text-slate-400 leading-tight">noahbennett@gmail.com</span>
      </div>
    </div>
  </div>
</header>
