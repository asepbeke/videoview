<script lang="ts">
  const categories = [
    { name: 'Action', image: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=300&q=80' },
    { name: 'Comedy', image: 'https://images.unsplash.com/photo-1514306191717-452ec28c7814?auto=format&fit=crop&w=300&q=80' },
    { name: 'Fantasy', image: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=300&q=80' },
    { name: 'Thriller', image: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=300&q=80' },
    { name: 'Romance', image: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=300&q=80' },
    { name: 'Horror', image: 'https://images.unsplash.com/photo-1509248961158-e54f6934749c?auto=format&fit=crop&w=300&q=80' },
    { name: 'Animation', image: 'https://images.unsplash.com/photo-1563089145-599997674d42?auto=format&fit=crop&w=300&q=80' },
    { name: 'Drama', image: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=300&q=80' }
  ];
</script>

<div class="w-full h-full flex flex-col justify-between">
  <!-- Header -->
  <div class="flex items-center justify-between mb-3 px-1">
    <h2 class="text-base font-bold text-white tracking-tight">Categories</h2>
    <a href="/library" class="text-xs text-slate-400 hover:text-indigo-400 transition-colors">
      View all
    </a>
  </div>

  <!-- 2x4 Grid -->
  <div class="grid grid-cols-2 gap-2.5 flex-1">
    {#each categories as cat}
      <a
        href={`/library?search=${encodeURIComponent(cat.name)}`}
        class="group relative rounded-xl overflow-hidden h-[74px] border border-white/[0.08] bg-[#141d28] flex items-center justify-center cursor-pointer shadow-sm hover:border-indigo-400/50 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
      >
        <!-- Background Artwork -->
        <img
          src={cat.image}
          alt={cat.name}
          loading="lazy"
          class="absolute inset-0 w-full h-full object-cover brightness-[0.45] group-hover:scale-110 group-hover:brightness-[0.6] transition-all duration-300"
        />
        <!-- Overlay -->
        <div class="absolute inset-0 bg-black/30 group-hover:bg-black/10 transition-colors"></div>
        <!-- Title Text -->
        <span class="relative z-10 text-xs font-semibold text-white tracking-wide drop-shadow-md">
          {cat.name}
        </span>
      </a>
    {/each}
  </div>
</div>
