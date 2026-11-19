import React, { useState, useEffect } from 'react';
import { History, Film, Trash2, Clock } from 'lucide-react';
import { getHistory, clearHistory } from '../utils/storage';
import VideoCard from '../components/VideoCard';

export default function HistoryPage({ onSelectVideo, onNavigateToLibrary }) {
  const [history, setHistory] = useState([]);

  const loadHistory = () => {
    setHistory(getHistory());
  };

  useEffect(() => {
    loadHistory();
    window.addEventListener('cinelib_storage_update', loadHistory);
    return () => window.removeEventListener('cinelib_storage_update', loadHistory);
  }, []);

  const handleClear = () => {
    if (window.confirm('Clear all your playback history?')) {
      clearHistory();
      setHistory([]);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <History className="w-6 h-6 text-indigo-500" />
            <span>Watch History</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Videos you have watched or previewed recently in this browser.
          </p>
        </div>

        {history.length > 0 && (
          <button
            onClick={handleClear}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 border border-rose-500/20 transition-all"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear History</span>
          </button>
        )}
      </div>

      {history.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {history.map((video) => (
            <VideoCard
              key={`${video.id}-${video.watchedAt || ''}`}
              video={video}
              onSelect={onSelectVideo}
            />
          ))}
        </div>
      ) : (
        <div className="glass-panel rounded-2xl p-12 text-center border border-white/10 my-8">
          <Clock className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white mb-2">No watch history yet</h3>
          <p className="text-sm text-slate-400 max-w-sm mx-auto mb-6">
            Videos you open and play will automatically appear here so you can easily resume watching.
          </p>
          <button
            onClick={onNavigateToLibrary}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-500 transition-all shadow-glow"
          >
            <Film className="w-4 h-4" />
            <span>Start Watching</span>
          </button>
        </div>
      )}
    </div>
  );
}
