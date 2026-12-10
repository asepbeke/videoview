<script lang="ts">
  import { onMount } from 'svelte';
  import { api } from '$lib/api/client';
  import { BarChart2, Database, HardDrive, Layers, Users, Activity, CheckCircle2, AlertCircle } from 'lucide-svelte';

  let health: any = $state(null);
  let sources: { source: string; count: number }[] = $state([]);
  let categories: { name: string; videoCount: number }[] = $state([]);
  let loading = $state(true);
  let errorMsg = $state('');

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

      if (!hRes.success && !sRes.success && !cRes.success) {
        errorMsg = 'Failed to load analytics data.';
      }
    } catch (err: any) {
      errorMsg = err?.message || 'Unable to load analytics.';
    } finally {
      loading = false;
    }
  });

  let total = $derived(health?.totalRecords || 0);
  let topHostsLabel = $derived(
    sources.length > 0
      ? sources
          .slice(0, 3)
          .map((s) => s.source)
          .join(', ')
      : 'None'
  );
</script>

<div class="max-w-6xl mx-auto py-2 sm:py-4">
  <div class="mb-8">
    <h1 class="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
      <BarChart2 class="w-6 h-6 text-indigo-400" />
      <span>Library Analytics</span>
    </h1>
    <p class="text-xs sm:text-sm text-slate-400 mt-1">
      Real-time metrics calculated from the Nexify streaming database.
    </p>
  </div>

  {#if loading}
    <div class="animate-pulse space-y-6">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {#each Array(4) as _}
          <div class="h-28 glass-panel rounded-[28px]"></div>
        {/each}
      </div>
    </div>
  {:else if errorMsg}
    <div class="glass-panel rounded-[32px] p-10 text-center my-8">
      <AlertCircle class="w-10 h-10 text-rose-400 mx-auto mb-3" />
      <h2 class="text-lg font-bold text-white mb-1">Analytics Unavailable</h2>
      <p class="text-sm text-slate-400">{errorMsg}</p>
    </div>
  {:else}
    <!-- Metrics Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      <div class="glass-panel rounded-[28px] p-5">
        <div class="flex items-center justify-between text-slate-400 mb-2">
          <span class="text-xs font-semibold uppercase tracking-wider">Total Videos</span>
          <HardDrive class="w-4 h-4 text-indigo-400" />
        </div>
        <div class="text-3xl font-extrabold text-white font-mono">
          {total.toLocaleString()}
        </div>
        <span class="text-[11px] text-emerald-400 flex items-center gap-1 mt-2">
          <CheckCircle2 class="w-3 h-3" /> Indexed records
        </span>
      </div>

      <div class="glass-panel rounded-[28px] p-5">
        <div class="flex items-center justify-between text-slate-400 mb-2">
          <span class="text-xs font-semibold uppercase tracking-wider">Active Hosts</span>
          <Layers class="w-4 h-4 text-violet-400" />
        </div>
        <div class="text-3xl font-extrabold text-white font-mono">
          {sources.length}
        </div>
        <span class="text-[11px] text-indigo-300 mt-2 block truncate">
          {topHostsLabel}
        </span>
      </div>

      <div class="glass-panel rounded-[28px] p-5">
        <div class="flex items-center justify-between text-slate-400 mb-2">
          <span class="text-xs font-semibold uppercase tracking-wider">Indexed Curators</span>
          <Users class="w-4 h-4 text-blue-400" />
        </div>
        <div class="text-3xl font-extrabold text-white font-mono">
          {categories.length}+
        </div>
        <span class="text-[11px] text-blue-300 mt-2 block truncate">
          Top: {categories[0]?.name || 'N/A'} ({(categories[0]?.videoCount || 0).toLocaleString()})
        </span>
      </div>

      <div class="glass-panel rounded-[28px] p-5">
        <div class="flex items-center justify-between text-slate-400 mb-2">
          <span class="text-xs font-semibold uppercase tracking-wider">Database Engine</span>
          <Database class="w-4 h-4 text-indigo-400" />
        </div>
        <div class="text-lg font-bold text-white font-mono mt-1">
          {health?.engine || 'SQLite 3'}
        </div>
        <span class="text-[11px] text-emerald-400 flex items-center gap-1 mt-2">
          <Activity class="w-3 h-3" /> Connected
        </span>
      </div>
    </div>

    <!-- Provider Breakdown & Top Curators -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 mb-8">
      <div class="glass-panel rounded-[32px] p-6">
        <h2 class="text-base font-bold text-white mb-4 flex items-center gap-2">
          <Layers class="w-4 h-4 text-indigo-400" />
          <span>Hosting Provider Breakdown</span>
        </h2>
        <div class="space-y-4">
          {#each sources as s}
            {@const pct = total > 0 ? ((s.count / total) * 100).toFixed(1) : '0'}
            <div class="space-y-1.5">
              <div class="flex items-center justify-between text-xs">
                <span class="font-semibold text-slate-200">{s.source}</span>
                <span class="font-mono text-slate-400">
                  {s.count.toLocaleString()} ({pct}%)
                </span>
              </div>
              <div class="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  class="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
                  style={`width: ${pct}%`}
                ></div>
              </div>
            </div>
          {/each}
        </div>
      </div>

      <div class="glass-panel rounded-[32px] p-6">
        <h2 class="text-base font-bold text-white mb-4 flex items-center gap-2">
          <Users class="w-4 h-4 text-blue-400" />
          <span>Top Video Curators</span>
        </h2>
        <div class="space-y-2 max-h-[340px] overflow-y-auto pr-1">
          {#each categories as c, idx}
            <div class="flex items-center justify-between p-3 rounded-[20px] bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.06] transition-all text-xs">
              <div class="flex items-center gap-3 min-w-0">
                <span
                  class={`w-5 h-5 rounded-full flex items-center justify-center font-mono font-bold text-[10px] shrink-0 ${
                    idx === 0
                      ? 'bg-indigo-500 text-white'
                      : idx === 1
                        ? 'bg-slate-300 text-black'
                        : idx === 2
                          ? 'bg-violet-500 text-white'
                          : 'bg-white/10 text-slate-300'
                  }`}
                >
                  {idx + 1}
                </span>
                <span class="font-medium text-slate-200 truncate">{c.name}</span>
              </div>
              <span class="font-mono text-indigo-400 font-semibold shrink-0">
                {c.videoCount.toLocaleString()} items
              </span>
            </div>
          {/each}
        </div>
      </div>
    </div>
  {/if}
</div>
