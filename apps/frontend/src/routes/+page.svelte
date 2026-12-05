<script lang="ts">
  import { onMount } from 'svelte';
  import type { VideoRecord } from '@cinelib/shared';
  import { api } from '$lib/api/client';
  import HeroCard from '$lib/components/HeroCard.svelte';
  import CategoriesWidget from '$lib/components/CategoriesWidget.svelte';
  import ContinueWatchingSection from '$lib/components/ContinueWatchingSection.svelte';
  import VideoCard from '$lib/components/VideoCard.svelte';
  import { AlertCircle } from 'lucide-svelte';

  let heroVideo: VideoRecord | undefined = $state(undefined);
  let continueVideos: VideoRecord[] = $state([]);
  let youMightLikeVideos: VideoRecord[] = $state([]);
  let loading = $state(true);
  let errorMsg = $state('');

  onMount(async () => {
    try {
      const [featRes, recRes] = await Promise.all([
        api.getFeatured(),
        api.getRecent()
      ]);

      if (featRes.success && featRes.data && featRes.data.length > 0) {
        heroVideo = featRes.data[0];
        continueVideos = featRes.data.slice(1, 7);
      }
      if (recRes.success && recRes.data) {
        youMightLikeVideos = recRes.data.slice(0, 6);
        if (continueVideos.length < 6) {
          continueVideos = recRes.data.slice(0, 6);
        }
      }
      if (!featRes.success && !recRes.success) {
        errorMsg = featRes.error || recRes.error || 'Failed to load videos from server.';
      }
    } catch (err: any) {
      errorMsg = err?.message || 'Unable to connect to video service.';
    } finally {
      loading = false;
    }
  });
</script>

<div class="space-y-8">
  {#if loading}
    <div class="animate-pulse space-y-6">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div class="lg:col-span-8 h-[320px] sm:h-[360px] bg-[#111923] rounded-3xl"></div>
        <div class="lg:col-span-4 h-[320px] sm:h-[360px] bg-[#111923] rounded-3xl"></div>
      </div>
      <div class="h-48 bg-[#111923] rounded-3xl"></div>
    </div>
  {:else if errorMsg}
    <div class="glass-panel rounded-2xl p-10 text-center my-8">
      <AlertCircle class="w-10 h-10 text-rose-400 mx-auto mb-3" />
      <h2 class="text-lg font-bold text-white mb-1">Unable to Load Feed</h2>
      <p class="text-sm text-slate-400 mb-5">{errorMsg}</p>
      <a
        href="/library"
        class="inline-flex items-center px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-colors"
      >
        Open Gallery
      </a>
    </div>
  {:else}
    <!-- Top Row: Hero Banner (8 Cols) + Categories Widget (4 Cols) -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div class="lg:col-span-8">
        <HeroCard video={heroVideo} />
      </div>
      <div class="lg:col-span-4">
        <CategoriesWidget />
      </div>
    </div>

    <!-- Middle Row: Continue Watching / Quick Picks -->
    <ContinueWatchingSection videos={continueVideos} />

    <!-- Bottom Row: You Might Like -->
    {#if youMightLikeVideos.length > 0}
      <section class="mt-8">
        <div class="flex items-center justify-between mb-4 px-1">
          <h2 class="text-base sm:text-lg font-bold text-white tracking-tight">You Might Like</h2>
          <a href="/library" class="text-xs text-slate-400 hover:text-indigo-400 transition-colors">
            View all
          </a>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {#each youMightLikeVideos as video (video.id)}
            <VideoCard {video} layout="portrait" />
          {/each}
        </div>
      </section>
    {/if}
  {/if}
</div>
