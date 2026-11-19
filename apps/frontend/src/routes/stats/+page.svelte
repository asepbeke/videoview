<script lang="ts">
  import { onMount } from 'svelte';
  import { api } from '$lib/api/client';
  import { BarChart2, Database, HardDrive, Layers, Users, Activity, CheckCircle2 } from 'lucide-svelte';

  let health: any = $state(null);
  let sources: { source: string; count: number }[] = $state([]);
  let categories: { name: string; videoCount: number }[] = $state([]);
  let loading = $state(true);

  onMount(async () => {
    try {
      const [hRes, sRes, cRes] = await Promise.all([
        api.getHealth(),
        api.getSources(),
        api.getCategories()
      ]);

      if (hRes.success) health = hRes.data;
      if (sRes.success && sRes.data) sources = sRes.data;
      if (cRes.success && cRes.data) categories = cRes.data;
    } finally {
      loading = false;
    }
  });

  let total = $derived(health?.totalRecords || 0);
</script>

<div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
  <div class="mb-8">
    <h1 class="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
      <BarChart2 class="w-6 h-6 text-indigo-500" />
      <span>Library Analytics & Insights</span>
    </h1>
    <p class="text-xs sm:text-sm text-slate-400 mt-1">
      Real-time metrics calculated from Next.js REST API and SQLite streaming database.
    </p>
  </div>

  {#if loading}
    <div class="animate-pulse space-y-6">
      <div class="grid grid-cols-1 sm:grid-cols-4 gap-4">
        {#each Array(4) as _}
          <div class="h-28 bg-surface rounded-2xl"></div>
        {/each}
      </div>
    </div>
  {:else}
    <!-- Metrics Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      <div class="glass-panel rounded-2xl p-5 border border-white/10">
        <div class="flex items-center justify-between text-slate-400 mb-2">
          <span class="text-xs font-semibold uppercase tracking-wider">Total Videos</span>
          <HardDrive class="w-4 h-4 text-indigo-400" />
        </div>
        <div class="text-3xl font-extrabold text-white font-mono">
          {total.toLocaleString()}
        </div>
        <span class="text-[11px] text-emerald-400 flex items-center gap-1 mt-2">
          <CheckCircle2 class="w-3 h-3" /> 100% Unique URLs
        </span>
      </div>

      <div class="glass-panel rounded-2xl p-5 border border-white/10">
        <div class="flex items-center justify-between text-slate-400 mb-2">
          <span class="text-xs font-semibold uppercase tracking-wider">Active Hosts</span>
          <Layers class="w-4 h-4 text-purple-400" />
        </div>
        <div class="text-3xl font-extrabold text-white font-mono">
          {sources.length}
        </div>
        <span class="text-[11px] text-purple-400 mt-2 block">
          Vidara, Playmogo & Vidaraa
        </span>
      </div>

      <div class="glass-panel rounded-2xl p-5 border border-white/10">
        <div class="flex items-center justify-between text-slate-400 mb-2">
          <span class="text-xs font-semibold uppercase tracking-wider">Indexed Curators</span>
          <Users class="w-4 h-4 text-cyan-400" />
        </div>
        <div class="text-3xl font-extrabold text-white font-mono">
          {categories.length}+
        </div>
        <span class="text-[11px] text-cyan-400 mt-2 block">
          Top: {categories[0]?.name || 'N/A'} ({categories[0]?.videoCount || 0})
        </span>
      </div>

      <div class="glass-panel rounded-2xl p-5 border border-white/10">
        <div class="flex items-center justify-between text-slate-400 mb-2">
          <span class="text-xs font-semibold uppercase tracking-wider">Database Engine</span>
          <Database class="w-4 h-4 text-amber-400" />
        </div>
        <div class="text-lg font-bold text-white font-mono mt-1">
          {health?.engine || 'SQLite 3'}
        </div>
        <span class="text-[11px] text-emerald-400 flex items-center gap-1 mt-2">
          <Activity class="w-3 h-3" /> Sub-millisecond latency
        </span>
      </div>
    </div>

    <!-- Provider breakdown -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
      <div class="glass-panel rounded-2xl p-6 border border-white/10">
        <h2 class="text-base font-bold text-white mb-4 flex items-center gap-2">
          <Layers class="w-4 h-4 text-indigo-400" />
          <span>Hosting Provider Breakdown</span>
        </h2>
        <div class="space-y-4">
          {#each sources as s}
            {@const pct = total > 0 ? ((s.count / total) * 100).toFixed(1) : 0}
            <div class="space-y-1.5">
              <div class="flex items-center justify-between text-xs">
                <span class="font-semibold text-slate-200">{s.source}</span>
                <span class="font-mono text-slate-400">
                  {s.count.toLocaleString()} ({pct}%)
                </span>
              </div>
              <div class="w-full h-2 rounded-full bg-slate-800/80 overflow-hidden">
                <div
                  class="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"
                  style={`width: ${pct}%`}
                ></div>
              </div>
            </div>
          {/each}
        </div>
      </div>

      <!-- Top Curators -->
      <div class="glass-panel rounded-2xl p-6 border border-white/10">
        <h2 class="text-base font-bold text-white mb-4 flex items-center gap-2">
          <Users class="w-4 h-4 text-cyan-400" />
          <span>Top Video Curators / Uploaders</span>
        </h2>
        <div class="space-y-2 max-h-[340px] overflow-y-auto pr-1">
          {#each categories as c, idx}
            <div class="flex items-center justify-between p-2.5 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-xs">
              <div class="flex items-center gap-3">
                <span class={`w-5 h-5 rounded-full flex items-center justify-center font-mono font-bold text-[10px] ${
                  idx === 0 ? 'bg-amber-500 text-black' :
                  idx === 1 ? 'bg-slate-300 text-black' :
                  idx === 2 ? 'bg-amber-700 text-white' : 'bg-slate-800 text-slate-400'
                }`}>
                  {idx + 1}
                </span>
                <span class="font-medium text-slate-200">{c.name}</span>
              </div>
              <span class="font-mono text-indigo-400 font-semibold">
                {c.videoCount.toLocaleString()} items
              </span>
            </div>
          {/each}
        </div>
      </div>
    </div>
  {/if}
</div>
