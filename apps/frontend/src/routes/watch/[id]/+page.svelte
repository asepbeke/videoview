<script lang="ts">
  import { onMount } from 'svelte';
  import { page } from '$app/stores';
  import type { VideoRecord } from '@cinelib/shared';
  import { api } from '$lib/api/client';
  import VideoPlayer from '$lib/components/VideoPlayer.svelte';
  import { AlertCircle } from 'lucide-svelte';

  let video: VideoRecord | null = $state(null);
  let related: VideoRecord[] = $state([]);
  let loading = $state(true);
  let errorMsg = $state('');

  onMount(async () => {
    const id = $page.params.id;
    if (!id) return;

    try {
      const res = await api.getVideoById(id);
      if (res.success && res.data) {
        video = res.data.video;
        related = res.data.related || [];
      } else {
        errorMsg = res.error || 'Video not found';
      }
    } catch (e: any) {
      errorMsg = e.message || 'Failed to load video';
    } finally {
      loading = false;
    }
  });
</script>

{#if loading}
  <div class="max-w-6xl mx-auto px-4 py-8 animate-pulse">
    <div class="aspect-video bg-surface rounded-2xl w-full mb-6"></div>
    <div class="h-8 bg-surface rounded w-2/3 mb-4"></div>
    <div class="h-4 bg-surface rounded w-1/3"></div>
  </div>
{:else if video}
  <VideoPlayer {video} {related} />
{:else}
  <div class="max-w-md mx-auto my-24 p-8 glass-panel rounded-2xl text-center border border-white/10">
    <AlertCircle class="w-12 h-12 text-rose-500 mx-auto mb-3" />
    <h2 class="text-xl font-bold text-white mb-2">Video Unavailable</h2>
    <p class="text-sm text-slate-400 mb-6">{errorMsg || 'Could not locate record in SQLite database.'}</p>
    <a
      href="/library"
      class="inline-block px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-500 transition-all"
    >
      Return to Library
    </a>
  </div>
{/if}
