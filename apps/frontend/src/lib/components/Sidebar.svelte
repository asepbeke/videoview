<script lang="ts">
  import { page } from '$app/stores';
  import { 
    Home, Compass, Heart, LayoutGrid, FolderHeart, 
    Clock, PlayCircle, Download, Settings 
  } from 'lucide-svelte';

  let currentPath = $derived($page.url.pathname);

  const mainNav = [
    { label: 'Home', href: '/', icon: Home },
    { label: 'Explore', href: '/library', icon: Compass },
    { label: 'Favourites', href: '/favorites', icon: Heart },
    { label: 'Genres', href: '/library?view=genres', icon: LayoutGrid },
  ];

  const libraryNav = [
    { label: 'My Collection', href: '/favorites', icon: FolderHeart },
    { label: 'Recently Added', href: '/library?sort=newest', icon: Clock },
    { label: 'Continue Watching', href: '/history', icon: PlayCircle },
    { label: 'Downloads', href: '/history', icon: Download },
  ];
</script>

<aside class="w-64 bg-sidebar border-r border-white/5 flex flex-col justify-between shrink-0 select-none min-h-screen p-6">
  <div>
    <!-- Logo: Teal Geometric Shape + Nexify -->
    <a href="/" class="flex items-center gap-3 mb-10 group">
      <div class="relative w-8 h-8 flex items-center justify-center">
        <!-- SVG geometric teal logo matching Nexify -->
        <svg viewBox="0 0 32 32" fill="none" class="w-8 h-8 drop-shadow-[0_0_12px_rgba(0,229,176,0.6)]">
          <path d="M6 8L16 3L26 8V24L16 29L6 24V8Z" stroke="#00e5b0" stroke-width="2.5" stroke-linejoin="round" />
          <path d="M11 12L21 20M11 20V12M21 20V12" stroke="#00e5b0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </div>
      <span class="text-2xl font-bold tracking-tight text-white font-sans">
        Nexify
      </span>
    </a>

    <!-- Main Navigation Section -->
    <nav class="space-y-1.5 mb-8">
      {#each mainNav as item}
        {@const Icon = item.icon}
        {@const isActive = currentPath === item.href || (item.href !== '/' && currentPath.startsWith(item.href))}
        <a
          href={item.href}
          class={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
            isActive
              ? 'bg-[#122324] text-nexify-teal font-semibold shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)] border border-nexify-teal/20'
              : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
          }`}
        >
          <Icon class={`w-4 h-4 ${isActive ? 'text-nexify-teal' : 'text-slate-400'}`} />
          <span>{item.label}</span>
        </a>
      {/each}
    </nav>

    <!-- Library Collection Section -->
    <nav class="space-y-1.5">
      {#each libraryNav as item}
        {@const Icon = item.icon}
        {@const isActive = currentPath === item.href}
        <a
          href={item.href}
          class={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
            isActive
              ? 'bg-[#122324] text-nexify-teal font-semibold border border-nexify-teal/20'
              : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
          }`}
        >
          <Icon class={`w-4 h-4 ${isActive ? 'text-nexify-teal' : 'text-slate-400'}`} />
          <span>{item.label}</span>
        </a>
      {/each}
    </nav>
  </div>

  <!-- Bottom: Settings -->
  <div class="pt-6 border-t border-white/5">
    <a
      href="/stats"
      class="flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium text-slate-400 hover:text-slate-200 hover:bg-white/5 transition-all"
    >
      <Settings class="w-4 h-4 text-slate-400" />
      <span>Settings</span>
    </a>
  </div>
</aside>
