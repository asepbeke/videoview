<script lang="ts">
  import { onMount } from 'svelte';
  import { Shield, RefreshCw, Download, Copy, Check, AlertTriangle, Globe, Lock } from 'lucide-svelte';
  import { api, type AdblockRulesResponse } from '$lib/api/client';
  import { toastStore } from '$lib/stores/storage';

  let rules: AdblockRulesResponse | null = $state(null);
  let loading = $state(true);
  let refreshing = $state(false);
  let copiedUblock = $state(false);
  let errorMsg = $state('');

  async function loadRules() {
    loading = true;
    errorMsg = '';
    const res = await api.getAdblockRules();
    if (res.success && res.data) {
      rules = res.data;
    } else {
      errorMsg = res.error || 'Failed to load adblock rules from Rust API';
    }
    loading = false;
  }

  async function handleRefresh() {
    refreshing = true;
    const res = await api.refreshAdblockRules();
    if (res.success && res.data) {
      rules = res.data;
      toastStore.show(`Refreshed ${res.data.verifiedCount} adblock rules`, 'success');
    } else {
      toastStore.show(res.error || 'Failed to refresh rules', 'error');
    }
    refreshing = false;
  }

  function handleDownloadHosts() {
    if (typeof window === 'undefined') return;
    window.location.href = '/api/playback/adblock-rules/hosts';
  }

  async function handleCopyUblock() {
    if (!rules || typeof navigator === 'undefined' || !navigator.clipboard) return;
    const lines = [
      '! Title: Nexify Confirmed Adblock List',
      `! Version: ${rules.version}`,
      ...rules.verifiedDomains.map((d) => `||${d}^`)
    ];
    await navigator.clipboard.writeText(lines.join('\n')).catch(() => {});
    copiedUblock = true;
    toastStore.show('Copied uBlock / AdGuard filter rules', 'success');
    setTimeout(() => (copiedUblock = false), 2000);
  }

  onMount(() => {
    loadRules();
  });
</script>

<div class="max-w-6xl mx-auto py-4 space-y-6">
  <!-- Header -->
  <div class="flex flex-wrap items-center justify-between gap-4">
    <div>
      <h1 class="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
        <Shield class="w-7 h-7 text-indigo-400" />
        <span>Browser-Level Adblock Rules</span>
      </h1>
      <p class="text-xs sm:text-sm text-slate-400 mt-1">
        Centralized domain rules served by Rust backend for uBlock Origin, AdGuard, or Windows DNS/hosts.
      </p>
    </div>

    <div class="flex flex-wrap items-center gap-2.5">
      <button
        type="button"
        onclick={handleRefresh}
        disabled={refreshing || loading}
        class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 text-xs sm:text-sm font-medium transition-all disabled:opacity-50"
      >
        <RefreshCw class={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
        <span>Refresh Rules</span>
      </button>

      <button
        type="button"
        onclick={handleCopyUblock}
        disabled={!rules}
        class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-200 border border-indigo-400/30 text-xs sm:text-sm font-semibold transition-all disabled:opacity-50"
      >
        {#if copiedUblock}
          <Check class="w-4 h-4 text-emerald-400" />
          <span>Copied Filter</span>
        {:else}
          <Copy class="w-4 h-4" />
          <span>Copy uBlock / AdGuard</span>
        {/if}
      </button>

      <button
        type="button"
        onclick={handleDownloadHosts}
        disabled={!rules}
        class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-semibold transition-all shadow-accent-glow disabled:opacity-50"
      >
        <Download class="w-4 h-4" />
        <span>Download Hosts</span>
      </button>
    </div>
  </div>

  <!-- Important Honest Browser Limitation Notice -->
  <div class="rounded-2xl p-4 bg-amber-500/10 border border-amber-400/30 flex items-start gap-3">
    <AlertTriangle class="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
    <div class="text-xs sm:text-sm text-amber-100/90 leading-relaxed">
      <strong class="text-amber-300">Configuration Loaded Only:</strong>
      Due to browser Same-Origin Policy and anti-sandbox checks on third-party video embeds (<code>vidara.to</code>),
      JavaScript cannot block cross-origin ad scripts inside the embed iframe. Apply these rules in
      <strong>uBlock Origin</strong>, <strong>AdGuard</strong>, or <strong>Windows hosts / DNS</strong> to block pop-ups and trackers.
    </div>
  </div>

  {#if loading}
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-pulse">
      {#each Array(3) as _}
        <div class="h-24 rounded-2xl bg-[#111923] border border-white/[0.06]"></div>
      {/each}
    </div>
  {:else if errorMsg}
    <div class="rounded-2xl p-6 bg-rose-950/40 border border-rose-500/30 text-rose-200 text-sm">
      {errorMsg}
    </div>
  {:else if rules}
    <!-- Status Summary Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="rounded-2xl p-4 bg-[#111923] border border-white/[0.08]">
        <p class="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Rules Status</p>
        <p class="text-lg font-bold text-emerald-400 mt-1">Config Ready (v{rules.version})</p>
        <p class="text-[11px] text-slate-500 mt-1 truncate">Source: {rules.source}</p>
      </div>

      <div class="rounded-2xl p-4 bg-[#111923] border border-white/[0.08]">
        <p class="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Verified Ad Domains</p>
        <p class="text-2xl font-extrabold text-white mt-1">{rules.verifiedCount}</p>
        <p class="text-[11px] text-slate-500 mt-1">Confirmed pop-up &amp; tracker hosts</p>
      </div>

      <div class="rounded-2xl p-4 bg-[#111923] border border-white/[0.08]">
        <p class="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Protected Video CDNs</p>
        <p class="text-2xl font-extrabold text-indigo-300 mt-1">{rules.protectedVideoDomains.length}</p>
        <p class="text-[11px] text-slate-500 mt-1">Never blocked (HLS / embed hosts)</p>
      </div>

      <div class="rounded-2xl p-4 bg-[#111923] border border-white/[0.08]">
        <p class="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Last Updated</p>
        <p class="text-xs font-mono text-slate-200 mt-2">{new Date(rules.updatedAt).toLocaleString()}</p>
        <p class="text-[11px] text-slate-500 mt-1">Referrer: {rules.referrerPolicy}</p>
      </div>
    </div>

    <!-- Setup Instructions -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div class="rounded-2xl p-5 bg-[#111923] border border-white/[0.08] space-y-2.5">
        <h2 class="text-base font-bold text-white flex items-center gap-2">
          <Globe class="w-4 h-4 text-indigo-400" />
          <span>1. Browser Setup (uBlock Origin / AdGuard)</span>
        </h2>
        <ol class="text-xs sm:text-sm text-slate-300 space-y-1.5 list-decimal list-inside">
          <li>Install <strong>uBlock Origin</strong> or <strong>AdGuard</strong> extension in Chrome/Edge/Firefox.</li>
          <li>Click <strong>Copy uBlock / AdGuard</strong> above.</li>
          <li>Open extension <em>Dashboard → My filters</em>, paste the rules, and click <strong>Apply changes</strong>.</li>
          <li>Reload the video page — pop-up tabs and ad scripts inside embeds will be blocked cleanly.</li>
        </ol>
      </div>

      <div class="rounded-2xl p-5 bg-[#111923] border border-white/[0.08] space-y-2.5">
        <h2 class="text-base font-bold text-white flex items-center gap-2">
          <Lock class="w-4 h-4 text-indigo-400" />
          <span>2. Windows Hosts / DNS Setup (Optional)</span>
        </h2>
        <ol class="text-xs sm:text-sm text-slate-300 space-y-1.5 list-decimal list-inside">
          <li>Preview the hosts block with: <code class="text-indigo-300">.\apps\rust-backend\deploy\update-windows-hosts.ps1</code></li>
          <li>To apply safely (creates automatic backup, updates only Nexify block), run PowerShell as <strong>Administrator</strong>:</li>
        </ol>
        <pre class="text-[11px] bg-black/50 p-2.5 rounded-xl border border-white/10 text-indigo-200 overflow-x-auto">.\apps\rust-backend\deploy\update-windows-hosts.ps1 -Apply</pre>
      </div>
    </div>

    <!-- Domain Lists -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div class="rounded-2xl p-5 bg-[#111923] border border-white/[0.08]">
        <h3 class="text-sm font-bold text-white mb-3">Verified Ad Domains ({rules.verifiedDomains.length})</h3>
        <div class="max-h-72 overflow-y-auto space-y-1 pr-1 font-mono text-xs text-rose-300">
          {#each rules.verifiedDomains as domain}
            <div class="px-2.5 py-1 rounded-lg bg-rose-500/10 border border-rose-500/15 truncate">{domain}</div>
          {/each}
        </div>
      </div>

      <div class="rounded-2xl p-5 bg-[#111923] border border-white/[0.08]">
        <h3 class="text-sm font-bold text-white mb-3">Candidate Domains ({rules.candidateDomains.length})</h3>
        <p class="text-[11px] text-slate-400 mb-2">Observed third-party hosts under investigation (not in hosts block).</p>
        <div class="max-h-64 overflow-y-auto space-y-1 pr-1 font-mono text-xs text-amber-300">
          {#each rules.candidateDomains as domain}
            <div class="px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/15 truncate">{domain}</div>
          {/each}
        </div>
      </div>

      <div class="rounded-2xl p-5 bg-[#111923] border border-white/[0.08]">
        <h3 class="text-sm font-bold text-white mb-3">Protected Video CDNs ({rules.protectedVideoDomains.length})</h3>
        <p class="text-[11px] text-slate-400 mb-2">Explicitly protected from blocking to preserve playback.</p>
        <div class="max-h-64 overflow-y-auto space-y-1 pr-1 font-mono text-xs text-emerald-300">
          {#each rules.protectedVideoDomains as domain}
            <div class="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/15 truncate">{domain}</div>
          {/each}
        </div>
      </div>
    </div>
  {/if}
</div>
