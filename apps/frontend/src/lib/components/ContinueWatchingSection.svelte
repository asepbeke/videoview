<script lang="ts">
  import type { VideoRecord } from '@cinelib/shared';
  import { Play } from 'lucide-svelte';
  import { historyStore, watchHistoryStore } from '$lib/stores/storage';

  let { videos = [] }: { videos?: VideoRecord[] } = $props();

  let activeWatchList = $derived($watchHistoryStore.map((w) => w.video));
  let progressMap = $derived(new Map($watchHistoryStore.map((w) => [w.videoId, w.progress])));
  let displayVideos = $derived(
    activeWatchList.length > 0
      ? activeWatchList.slice(0, 6)
      : $historyStore.length > 0
        ? $historyStore.slice(0, 6)
        : videos.slice(0, 6)
  );
  let isHistory = $derived(activeWatchList.length > 0 || $historyStore.length > 0);
  let leftVideos = $derived(displayVideos.slice(0, 5));
  let featuredVideo = $derived(displayVideos[5] || displayVideos[0] || null);
</script>

{#if displayVideos.length > 0}
  <section class="mt-8">
    <div class="flex items-center justify-between mb-4 px-1">
      <h2 class="text-base sm:text-lg font-bold text-white tracking-tight">
        {isHistory ? 'Continue Watching' : 'Quick Picks'}
      </h2>
      <a
        href={activeWatchList.length > 0 ? '/continue-watching' : isHistory ? '/history' : '/library'}
        class="text-xs text-slate-400 hover:text-indigo-400 transition-colors"
      >
        View all
      </a>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
      <!-- Left Cards Grid -->
      <div class="lg:col-span-7 flex flex-col gap-4">
        <div class="grid grid-cols-2 gap-3 sm:gap-4">
          {#each leftVideos.slice(0, 2) as video (video.id)}
            <a
              href={`/watch/${video.id}`}
              target="nexify_player"
              class="group relative aspect-[16/10] rounded-2xl overflow-hidden bg-[#111923] border border-white/[0.08] hover:border-indigo-400/50 transition-all shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              <img
                src={video.thumbnailUrl}
                alt={video.title}
                loading="lazy"
                decoding="async"
                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent"></div>

              <div class="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <div class="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-accent-glow">
                  <Play class="w-4 h-4 fill-current ml-0.5" />
                </div>
              </div>

              <div class="absolute bottom-2.5 left-3 right-3">
                <p class="text-xs font-semibold text-white line-clamp-1 drop-shadow">
                  {video.title}
                </p>
                <p class="text-[10px] text-slate-300 truncate">{video.provider}</p>
              </div>
              {#if (progressMap.get(video.id) || 0) > 0}
                <div class="absolute bottom-0 inset-x-0 h-1 bg-white/15">
                  <div class="h-full bg-indigo-500" style={`width: ${progressMap.get(video.id)}%`}></div>
                </div>
              {/if}
            </a>
          {/each}
        </div>

        {#if leftVideos.length > 2}
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
            {#each leftVideos.slice(2, 5) as video (video.id)}
              <a
                href={`/watch/${video.id}`}
                target="nexify_player"
                class="group relative aspect-[16/10] rounded-2xl overflow-hidden bg-[#111923] border border-white/[0.08] hover:border-indigo-400/50 transition-all shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              >
                <img
                  src={video.thumbnailUrl}
                  alt={video.title}
                  loading="lazy"
                  decoding="async"
                  class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div class="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent"></div>

                <div class="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <div class="w-9 h-9 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-accent-glow">
                    <Play class="w-3.5 h-3.5 fill-current ml-0.5" />
                  </div>
                </div>

                <div class="absolute bottom-2 left-2.5 right-2.5">
                  <p class="text-[11px] font-semibold text-white line-clamp-1 drop-shadow">
                    {video.title}
                  </p>
                </div>
              </a>
            {/each}
          </div>
        {/if}
      </div>

      <!-- Right Featured Card -->
      {#if featuredVideo}
        <div class="lg:col-span-5 h-full">
          <a
            href={`/watch/${featuredVideo.id}`}
            target="nexify_player"
            class="group relative flex flex-col justify-between w-full h-full min-h-[220px] rounded-3xl overflow-hidden bg-[#111923] border border-white/[0.08] hover:border-indigo-400/50 transition-all shadow-card-soft p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            <img
              src={featuredVideo.thumbnailUrl}
              alt={featuredVideo.title}
              loading="lazy"
              decoding="async"
              class="absolute inset-0 w-full h-full object-cover brightness-[0.8] group-hover:scale-105 transition-transform duration-500"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/40"></div>

            <div class="relative z-10 flex items-center justify-between gap-2">
              <span class="px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wide bg-black/60 text-indigo-300 border border-indigo-400/25 backdrop-blur-md">
                {featuredVideo.provider}
              </span>
            </div>

            <div class="relative z-10 my-auto flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <div class="w-14 h-14 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-accent-glow">
                <Play class="w-6 h-6 fill-current ml-1" />
              </div>
            </div>

            <div class="relative z-10">
              <h3 class="text-lg sm:text-xl font-bold text-white tracking-tight drop-shadow-md line-clamp-1">
                {featuredVideo.title}
              </h3>
              <p class="text-xs text-slate-300 mt-0.5 truncate">
                Curator: {featuredVideo.username || 'Anonymous'}
              </p>
            </div>
          </a>
        </div>
      {/if}
    </div>
  </section>
{/if}
