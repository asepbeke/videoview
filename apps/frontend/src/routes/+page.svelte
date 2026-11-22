<script lang="ts">
  import { onMount } from 'svelte';
  import type { VideoRecord } from '@cinelib/shared';
  import { api } from '$lib/api/client';
  import { historyStore } from '$lib/stores/storage';
  import HeroCard from '$lib/components/HeroCard.svelte';
  import CategoriesWidget from '$lib/components/CategoriesWidget.svelte';
  import ContinueWatchingSection from '$lib/components/ContinueWatchingSection.svelte';
  import VideoCard from '$lib/components/VideoCard.svelte';

  let heroVideo: VideoRecord | undefined = $state(undefined);
  let continueVideos: VideoRecord[] = $state([]);
  let youMightLikeVideos: VideoRecord[] = $state([]);
  let loading = $state(true);

  onMount(async () => {
    historyStore.init();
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
        youMightLikeVideos = recRes.data.slice(0, 7);
        if (continueVideos.length < 6) {
          continueVideos = recRes.data.slice(0, 6);
        }
      }
    } finally {
      loading = false;
    }
  });
</script>

<div class="space-y-8">
  {#if loading}
    <div class="animate-pulse space-y-6">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div class="lg:col-span-8 h-[360px] bg-[#111923] rounded-3xl"></div>
        <div class="lg:col-span-4 h-[360px] bg-[#111923] rounded-3xl"></div>
      </div>
      <div class="h-48 bg-[#111923] rounded-3xl"></div>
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

    <!-- Middle Row: Continue Watching Section -->
    <ContinueWatchingSection videos={continueVideos} />

    <!-- Bottom Row: You Might Like (Portrait Gallery Grid) -->
    {#if youMightLikeVideos.length > 0}
      <section class="mt-8">
        <div class="flex items-center justify-between mb-4 px-1">
          <h2 class="text-base sm:text-lg font-bold text-white tracking-tight">You Might Like</h2>
          <a href="/library" class="text-xs text-slate-400 hover:text-nexify-teal transition-colors">
            View all
          </a>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7 gap-4">
          {#each youMightLikeVideos as video (video.id)}
            <VideoCard {video} layout="portrait" />
          {/each}
        </div>
      </section>
    {/if}
  {/if}
</div>
