<script lang="ts">
  import { page } from '$app/stores';
  import type { VideoRecord } from '@cinelib/shared';
  import { api } from '$lib/api/client';
  import VideoPlayer from '$lib/components/VideoPlayer.svelte';
  import { AlertCircle } from 'lucide-svelte';

  let video: VideoRecord | null = $state(null);
  let related: VideoRecord[] = $state([]);
  let loading = $state(true);
  let errorMsg = $state('');

  $effect(() => {
    const id = $page.params.id;
    if (!id) return;

    let cancelled = false;
    loading = true;
    errorMsg = '';

    api
      .getVideoById(id)
      .then((res) => {
        if (cancelled) return;
        if (res.success && res.data) {
          video = res.data.video;
          related = res.data.related || [];
        } else {
          video = null;
          errorMsg = res.error || 'Video not found';
        }
      })
      .catch((e: any) => {
        if (cancelled) return;
        video = null;
        errorMsg = e?.message || 'Failed to load video';
      })
      .finally(() => {
        if (!cancelled) loading = false;
      });

    return () => {
      cancelled = true;
    };
  });
</script>

{#if loading}
  <div class="max-w-6xl mx-auto py-4 animate-pulse">
    <div class="aspect-video bg-[#111923] rounded-2xl w-full mb-6 border border-white/[0.06]"></div>
    <div class="h-8 bg-[#111923] rounded w-2/3 mb-4"></div>
    <div class="h-4 bg-[#111923] rounded w-1/3"></div>
  </div>
{:else if video}
  <VideoPlayer {video} {related} />
{:else}
  <div class="max-w-md mx-auto my-24 p-8 glass-panel rounded-2xl text-center">
    <AlertCircle class="w-12 h-12 text-rose-400 mx-auto mb-3" />
    <h2 class="text-xl font-bold text-white mb-2">Video Unavailable</h2>
    <p class="text-sm text-slate-400 mb-6">{errorMsg || 'Could not locate record in database.'}</p>
    <a
      href="/library"
      class="inline-block px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-all shadow-accent-glow"
    >
      Return to Gallery
    </a>
  </div>
{/if}
