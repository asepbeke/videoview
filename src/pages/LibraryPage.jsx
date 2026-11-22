import React, { useState, useEffect } from 'react';
import { Film, AlertCircle, RefreshCw, Layers } from 'lucide-react';
import FilterBar from '../components/FilterBar';
import VideoCard from '../components/VideoCard';
import Pagination from '../components/Pagination';

export default function LibraryPage({ onSelectVideo, initialProvider = '', initialSearch = '' }) {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalVideos, setTotalVideos] = useState(0);

  const [search, setSearch] = useState(initialSearch);
  const [selectedProvider, setSelectedProvider] = useState(initialProvider);
  const [sort, setSort] = useState('newest');
  const [providers, setProviders] = useState([]);

  // Fetch providers list once
  useEffect(() => {
    fetch('/api/providers')
      .then(res => res.json())
      .then(res => {
        if (res.success) {
          setProviders(res.data);
        }
      })
      .catch(err => console.error('Error fetching providers:', err));
  }, []);

  // Sync initial props if changed
  useEffect(() => {
    if (initialProvider !== undefined) setSelectedProvider(initialProvider);
  }, [initialProvider]);

  useEffect(() => {
    if (initialSearch !== undefined) setSearch(initialSearch);
  }, [initialSearch]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [search, selectedProvider, sort]);

  // Fetch videos
  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({
      page: String(page),
      limit: '24',
      search: search.trim(),
      provider: selectedProvider,
      sort: sort
    });

    const timeoutId = setTimeout(() => {
      fetch(`/api/videos?${params.toString()}`)
        .then(res => res.json())
        .then(res => {
          if (res.success) {
            setVideos(res.data);
            setTotalPages(res.pagination.totalPages);
            setTotalVideos(res.pagination.total);
          }
        })
        .catch(err => console.error('Error fetching videos:', err))
        .finally(() => setLoading(false));
    }, 200); // 200ms debounce

    return () => clearTimeout(timeoutId);
  }, [page, search, selectedProvider, sort]);

  const handleResetFilters = () => {
    setSearch('');
    setSelectedProvider('');
    setSort('newest');
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      
      {/* Page Title & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Film className="w-6 h-6 text-indigo-500" />
            <span>Video Library</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Browse through 11,000+ streaming entries with fast indexed search.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <FilterBar
        search={search}
        setSearch={setSearch}
        selectedProvider={selectedProvider}
        setSelectedProvider={setSelectedProvider}
        sort={sort}
        setSort={setSort}
        providers={providers}
        totalResults={totalVideos}
        onReset={handleResetFilters}
      />

      {/* Loading Skeletons */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-4">
          {[...Array(28)].map((_, idx) => (
            <div key={idx} className="flex flex-col bg-surface rounded-2xl overflow-hidden border border-white/5 animate-pulse">
              <div className="aspect-[2/3] bg-slate-800/60 w-full" />
              <div className="p-3 space-y-2">
                <div className="h-3.5 bg-slate-800/80 rounded w-5/6" />
                <div className="h-3 bg-slate-800/40 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : videos.length > 0 ? (
        /* Video Cards Grid - Portrait Gallery */
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-4">
          {videos.map((video) => (
            <VideoCard
              key={video.id}
              video={video}
              layout="portrait"
              onSelect={onSelectVideo}
            />
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="glass-panel rounded-2xl p-12 text-center border border-white/10 my-8">
          <AlertCircle className="w-12 h-12 text-slate-500 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white mb-2">No videos found</h3>
          <p className="text-sm text-slate-400 max-w-sm mx-auto mb-6">
            We couldn't find any videos matching your search or filter criteria. Try adjusting your search query or reset the filters.
          </p>
          <button
            onClick={handleResetFilters}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-500 transition-all shadow-glow"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Reset All Filters</span>
          </button>
        </div>
      )}

      {/* Pagination Controls */}
      <Pagination
        currentPage={page}
        totalPages={totalPages}
        onPageChange={(newPage) => {
          setPage(newPage);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

    </div>
  );
}
