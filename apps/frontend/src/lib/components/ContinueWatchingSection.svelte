<script lang="ts">
  import type { VideoRecord } from '@cinelib/shared';
  import { Play } from 'lucide-svelte';

  let { videos = [] } = $props<{ videos: VideoRecord[] }>();

  // Mock progress attributes for aesthetic demonstration if not saved in localStorage
  const sampleProgress = [
    { current: '25:00', total: '28:50', percent: 85 },
    { current: '22:47', total: '59:44', percent: 38 },
    { current: '19:59', total: '42:10', percent: 48 },
    { current: '13:42', total: '18:00', percent: 76 },
    { current: '12:50', total: '46:19', percent: 28 },
    { current: '57:39', total: '1:29:46', percent: 64 },
  ];

  // We assign the first 5 videos to the left grid, and the 6th video (or a selected one) to the right big card
  let leftVideos = $derived(videos.slice(0, 5));
  let featuredVideo = $derived(videos[5] || videos[0] || null);
</script>

<div class="mt-8">
  <!-- Header -->
  <div class="flex items-center justify-between mb-4 px-1">
    <h2 class="text-base sm:text-lg font-bold text-white tracking-tight">Continue Watching</h2>
    <a href="/history" class="text-xs text-slate-400 hover:text-nexify-teal transition-colors">
      View all
    </a>
  </div>

  <!-- Layout: Left (2-row asymmetrical grid) + Right (Featured Card) -->
  <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
    
    <!-- Left Cards Grid (7 Cols on large screens) -->
    <div class="lg:col-span-7 flex flex-col gap-4">
      <!-- Top Row of Left: 2 cards -->
      <div class="grid grid-cols-2 gap-4">
        {#each leftVideos.slice(0, 2) as video, idx}
          {@const prog = sampleProgress[idx] || { current: '15:20', total: '32:00', percent: 50 }}
          <a
            href={`/watch/${video.id}`}
            class="group relative aspect-[16/10] rounded-2xl overflow-hidden bg-[#111923] border border-white/5 hover:border-nexify-teal/40 transition-all shadow-sm"
          >
            <img
              src={video.thumbnailUrl}
              alt={video.title}
              class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20"></div>

            <!-- Hover Play Button -->
            <div class="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <div class="w-10 h-10 rounded-full bg-nexify-teal text-[#091118] flex items-center justify-center shadow-teal-glow">
                <Play class="w-4 h-4 fill-current ml-0.5" />
              </div>
            </div>

            <!-- Bottom Timestamps & Cyan Progress Bar -->
            <div class="absolute bottom-2.5 left-3 right-3 space-y-1.5">
              <div class="flex items-center justify-between text-[10px] font-mono font-medium text-slate-300 drop-shadow">
                <span>{prog.current}</span>
                <span>{prog.total}</span>
              </div>
              <div class="w-full h-1 bg-white/20 rounded-full overflow-hidden">
                <div class="h-full bg-nexify-teal rounded-full shadow-[0_0_6px_#00e5b0]" style={`width: ${prog.percent}%`}></div>
              </div>
            </div>
          </a>
        {/each}
      </div>

      <!-- Bottom Row of Left: 3 cards -->
      <div class="grid grid-cols-3 gap-4">
        {#each leftVideos.slice(2, 5) as video, idx}
          {@const prog = sampleProgress[idx + 2] || { current: '10:00', total: '40:00', percent: 25 }}
          <a
            href={`/watch/${video.id}`}
            class="group relative aspect-[16/10] rounded-2xl overflow-hidden bg-[#111923] border border-white/5 hover:border-nexify-teal/40 transition-all shadow-sm"
          >
            <img
              src={video.thumbnailUrl}
              alt={video.title}
              class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20"></div>

            <!-- Hover Play Button -->
            <div class="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <div class="w-9 h-9 rounded-full bg-nexify-teal text-[#091118] flex items-center justify-center shadow-teal-glow">
                <Play class="w-3.5 h-3.5 fill-current ml-0.5" />
              </div>
            </div>

            <!-- Bottom Timestamps & Cyan Progress Bar -->
            <div class="absolute bottom-2.5 left-2.5 right-2.5 space-y-1.5">
              <div class="flex items-center justify-between text-[9px] font-mono font-medium text-slate-300 drop-shadow">
                <span>{prog.current}</span>
                <span>{prog.total}</span>
              </div>
              <div class="w-full h-1 bg-white/20 rounded-full overflow-hidden">
                <div class="h-full bg-nexify-teal rounded-full shadow-[0_0_6px_#00e5b0]" style={`width: ${prog.percent}%`}></div>
              </div>
            </div>
          </a>
        {/each}
      </div>
    </div>

    <!-- Right Featured Big Continue Watching Card (5 Cols on large screens) -->
    {#if featuredVideo}
      {@const prog = sampleProgress[5]}
      <div class="lg:col-span-5 h-full">
        <a
          href={`/watch/${featuredVideo.id}`}
          class="group relative flex flex-col justify-between w-full h-full min-h-[220px] rounded-3xl overflow-hidden bg-[#111923] border border-white/5 hover:border-nexify-teal/40 transition-all shadow-card-soft p-5"
        >
          <!-- Background Poster Image -->
          <img
            src={featuredVideo.thumbnailUrl}
            alt={featuredVideo.title}
            class="absolute inset-0 w-full h-full object-cover brightness-[0.75] group-hover:scale-105 transition-transform duration-500"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/40"></div>

          <!-- Top Overlay Title -->
          <div class="relative z-10">
            <h3 class="text-xl font-bold text-white tracking-tight drop-shadow-md line-clamp-1">
              {featuredVideo.title}
            </h3>
          </div>

          <!-- Center Play Icon on Hover -->
          <div class="relative z-10 my-auto flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <div class="w-14 h-14 rounded-full bg-nexify-teal text-[#091118] flex items-center justify-center shadow-teal-glow">
              <Play class="w-6 h-6 fill-current ml-1" />
            </div>
          </div>

          <!-- Bottom Time & Wide Progress Bar -->
          <div class="relative z-10 space-y-2">
            <div class="flex items-center justify-between text-xs font-mono font-semibold text-slate-200 drop-shadow">
              <span>{prog.current}</span>
              <span>{prog.total}</span>
            </div>
            <div class="w-full h-1.5 bg-white/20 rounded-full overflow-hidden">
              <div class="h-full bg-nexify-teal rounded-full shadow-[0_0_8px_#00e5b0]" style={`width: ${prog.percent}%`}></div>
            </div>
          </div>
        </a>
      </div>
    {/if}

  </div>
</div>
