import React, { useState, useEffect } from 'react';
import { Sparkles, Clock, Film, Layers, ArrowRight, TrendingUp, Users } from 'lucide-react';
import HeroBanner from '../components/HeroBanner';
import VideoCard from '../components/VideoCard';
import { getHistory } from '../utils/storage';

export default function HomePage({ onSelectVideo, onNavigateToLibrary }) {
  const [discovery, setDiscovery] = useState(null);
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    setHistory(getHistory().slice(0, 8));

    fetch('/api/discovery')
      .then(res => res.json())
      .then(res => {
        if (res.success) {
          setDiscovery(res.data);
        }
      })
      .catch(err => console.error('Failed to load discovery sections:', err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-pulse">
        <div className="h-96 bg-surface rounded-2xl mb-12"></div>
        <div className="h-8 bg-surface w-48 rounded mb-6"></div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="aspect-video bg-surface rounded-xl"></div>
          ))}
        </div>
      </div>
    );
  }

  const heroVideos = discovery?.hero || [];
  const recentVideos = discovery?.recent || [];
  const vidaraVideos = discovery?.vidara || [];
  const playmogoVideos = discovery?.playmogo || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      
      {/* Featured Hero Carousel Banner */}
      {heroVideos.length > 0 && (
        <HeroBanner
          featuredVideos={heroVideos}
          onSelectVideo={onSelectVideo}
        />
      )}

      {/* Continue Watching Row (if user has watch history) */}
      {history.length > 0 && (
        <section className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-indigo-400" />
              <h2 className="text-xl font-bold text-white tracking-tight">Continue Watching</h2>
            </div>
            <span className="text-xs text-slate-500 font-mono">From your local session</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-4">
            {history.map((video) => (
              <VideoCard
                key={video.id}
                video={video}
                onSelect={onSelectVideo}
              />
            ))}
          </div>
        </section>
      )}

      {/* Recently Added Section */}
      <section className="mb-12">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-indigo-400" />
            <h2 className="text-xl font-bold text-white tracking-tight">Recently Added</h2>
          </div>
          <button
            onClick={() => onNavigateToLibrary()}
            className="flex items-center gap-1 text-xs sm:text-sm text-indigo-400 hover:text-indigo-300 font-medium transition-colors"
          >
            <span>View All</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {recentVideos.slice(0, 10).map((video) => (
            <VideoCard
              key={video.id}
              video={video}
              onSelect={onSelectVideo}
            />
          ))}
        </div>
      </section>

      {/* Vidara Stream Showcase */}
      {vidaraVideos.length > 0 && (
        <section className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-purple-400" />
              <h2 className="text-xl font-bold text-white tracking-tight">Vidara Network Releases</h2>
            </div>
            <button
              onClick={() => onNavigateToLibrary('vidara.to')}
              className="flex items-center gap-1 text-xs sm:text-sm text-purple-400 hover:text-purple-300 font-medium transition-colors"
            >
              <span>Explore Vidara (9,000+)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {vidaraVideos.slice(0, 10).map((video) => (
              <VideoCard
                key={video.id}
                video={video}
                onSelect={onSelectVideo}
              />
            ))}
          </div>
        </section>
      )}

      {/* Playmogo Section */}
      {playmogoVideos.length > 0 && (
        <section className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Film className="w-5 h-5 text-cyan-400" />
              <h2 className="text-xl font-bold text-white tracking-tight">Playmogo Streams</h2>
            </div>
            <button
              onClick={() => onNavigateToLibrary('playmogo.com')}
              className="flex items-center gap-1 text-xs sm:text-sm text-cyan-400 hover:text-cyan-300 font-medium transition-colors"
            >
              <span>Explore Playmogo</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {playmogoVideos.slice(0, 10).map((video) => (
              <VideoCard
                key={video.id}
                video={video}
                onSelect={onSelectVideo}
              />
            ))}
          </div>
        </section>
      )}

      {/* Bottom CTA to Full Catalog */}
      <div className="glass-panel rounded-2xl p-8 sm:p-12 text-center border border-white/10 relative overflow-hidden my-8">
        <div className="absolute -top-24 -left-24 w-72 h-72 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />

        <h3 className="text-2xl sm:text-3xl font-extrabold text-white mb-3">
          Explore the Entire Streaming Vault
        </h3>
        <p className="text-slate-400 text-sm max-w-xl mx-auto mb-6">
          Over 11,000 video records indexed with lightning-fast SQLite search, provider filtering, and seamless cinematic player.
        </p>
        <button
          onClick={() => onNavigateToLibrary()}
          className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold text-sm hover:from-indigo-500 hover:to-purple-500 shadow-glow transition-all hover:scale-105"
        >
          <Film className="w-4 h-4" />
          <span>Browse Complete Library</span>
        </button>
      </div>

    </div>
  );
}
