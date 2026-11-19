import React, { useState, useEffect } from 'react';
import { Bookmark, Film, Trash2 } from 'lucide-react';
import { getFavorites } from '../utils/storage';
import VideoCard from '../components/VideoCard';

export default function FavoritesPage({ onSelectVideo, onNavigateToLibrary }) {
  const [favorites, setFavorites] = useState([]);

  const loadFavorites = () => {
    setFavorites(getFavorites());
  };

  useEffect(() => {
    loadFavorites();
    window.addEventListener('cinelib_storage_update', loadFavorites);
    return () => window.removeEventListener('cinelib_storage_update', loadFavorites);
  }, []);

  const handleClearAll = () => {
    if (window.confirm('Are you sure you want to clear all saved favorites?')) {
      localStorage.removeItem('cinelib_favorites');
      setFavorites([]);
      window.dispatchEvent(new Event('cinelib_storage_update'));
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Bookmark className="w-6 h-6 text-indigo-500 fill-current" />
            <span>My Watchlist</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            {favorites.length} saved video{favorites.length === 1 ? '' : 's'} stored locally in your browser.
          </p>
        </div>

        {favorites.length > 0 && (
          <button
            onClick={handleClearAll}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 border border-rose-500/20 transition-all"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Watchlist</span>
          </button>
        )}
      </div>

      {favorites.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {favorites.map((video) => (
            <VideoCard
              key={video.id}
              video={video}
              onSelect={onSelectVideo}
            />
          ))}
        </div>
      ) : (
        <div className="glass-panel rounded-2xl p-12 text-center border border-white/10 my-8">
          <Bookmark className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white mb-2">Your watchlist is empty</h3>
          <p className="text-sm text-slate-400 max-w-sm mx-auto mb-6">
            Click the bookmark icon on any video card to save it for quick access later.
          </p>
          <button
            onClick={onNavigateToLibrary}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-500 transition-all shadow-glow"
          >
            <Film className="w-4 h-4" />
            <span>Browse Videos</span>
          </button>
        </div>
      )}
    </div>
  );
}
