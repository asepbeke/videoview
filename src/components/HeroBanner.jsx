import React, { useState, useEffect } from 'react';
import { Play, Bookmark, Info, ChevronLeft, ChevronRight, Sparkles, User, Calendar } from 'lucide-react';
import { isFavorite, toggleFavorite } from '../utils/storage';
import { getProviderBadgeStyle, formatDate, FALLBACK_THUMBNAIL } from '../utils/videoHelper';

export default function HeroBanner({ featuredVideos = [], onSelectVideo }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [favorite, setFavorite] = useState(false);

  const currentVideo = featuredVideos[currentIndex] || null;

  useEffect(() => {
    if (currentVideo) {
      setFavorite(isFavorite(currentVideo.id));
    }
  }, [currentVideo]);

  // Auto rotate carousel every 8 seconds
  useEffect(() => {
    if (featuredVideos.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % featuredVideos.length);
    }, 8000);
    return () => clearInterval(timer);
  }, [featuredVideos.length]);

  if (!currentVideo) return null;

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + featuredVideos.length) % featuredVideos.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % featuredVideos.length);
  };

  const handleToggleFavorite = () => {
    const status = toggleFavorite(currentVideo);
    setFavorite(status);
  };

  return (
    <div className="relative w-full rounded-2xl overflow-hidden glass-panel border border-white/10 mb-8 sm:mb-12 shadow-2xl">
      {/* Background Hero Image with blur and deep gradient */}
      <div className="relative aspect-[21/9] sm:aspect-[2.4/1] w-full min-h-[360px] sm:min-h-[440px] max-h-[560px]">
        <img
          src={currentVideo.thumbnailUrl || FALLBACK_THUMBNAIL}
          alt={currentVideo.title}
          className="w-full h-full object-cover brightness-50 contrast-110 filter transform scale-105 transition-all duration-1000 ease-out"
        />

        {/* Cinematic Multi-stop Vignette Gradients */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#07090e] via-[#07090e]/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#07090e] via-[#07090e]/80 to-transparent" />
        <div className="absolute inset-0 bg-radial-gradient from-transparent to-black/70 pointer-events-none" />

        {/* Content Container */}
        <div className="absolute inset-0 p-6 sm:p-10 lg:p-12 flex flex-col justify-end max-w-3xl z-10">
          
          {/* Top Badges */}
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="px-2.5 py-1 rounded-md text-[11px] font-bold tracking-wider uppercase bg-indigo-600 text-white shadow-glow flex items-center gap-1.5">
              <Sparkles className="w-3 h-3" /> Featured Spotlight
            </span>
            <span className={`px-2.5 py-1 rounded-md text-[11px] font-semibold uppercase border backdrop-blur-md ${getProviderBadgeStyle(currentVideo.provider)}`}>
              {currentVideo.provider}
            </span>
          </div>

          {/* Title */}
          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight mb-3 line-clamp-2 drop-shadow-md">
            {currentVideo.title}
          </h1>

          {/* Meta Info */}
          <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-300 mb-6">
            <div className="flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-indigo-400" />
              <span>{currentVideo.username || 'Curator'}</span>
            </div>
            <span>•</span>
            <div className="flex items-center gap-1.5 font-mono text-slate-400">
              <Calendar className="w-3.5 h-3.5 text-indigo-400" />
              <span>{formatDate(currentVideo.createdAt)}</span>
            </div>
            <span>•</span>
            <span className="text-xs px-2 py-0.5 rounded bg-white/10 font-mono text-slate-300">
              ID #{currentVideo.id}
            </span>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => onSelectVideo(currentVideo)}
              className="flex items-center gap-2.5 px-6 py-3 rounded-xl bg-white text-slate-950 font-bold text-sm hover:bg-slate-200 transition-all shadow-glow hover:scale-[1.02] active:scale-[0.98]"
            >
              <Play className="w-4 h-4 fill-current ml-0.5" />
              <span>Watch Now</span>
            </button>

            <button
              onClick={handleToggleFavorite}
              className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium border backdrop-blur-md transition-all ${
                favorite 
                  ? 'bg-indigo-600 text-white border-indigo-500 shadow-glow' 
                  : 'bg-white/10 text-white border-white/10 hover:bg-white/20'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${favorite ? 'fill-current' : ''}`} />
              <span>{favorite ? 'In Watchlist' : 'Add to List'}</span>
            </button>
          </div>

        </div>

        {/* Carousel Controls */}
        {featuredVideos.length > 1 && (
          <div className="absolute bottom-6 right-6 z-20 flex items-center gap-2">
            <button
              onClick={handlePrev}
              className="p-2 rounded-full bg-black/40 hover:bg-black/80 text-white border border-white/10 backdrop-blur-md transition-all"
              aria-label="Previous featured video"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="flex gap-1.5 px-2">
              {featuredVideos.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentIndex(idx)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === currentIndex ? 'w-6 bg-indigo-500' : 'w-1.5 bg-white/30 hover:bg-white/60'
                  }`}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>
            <button
              onClick={handleNext}
              className="p-2 rounded-full bg-black/40 hover:bg-black/80 text-white border border-white/10 backdrop-blur-md transition-all"
              aria-label="Next featured video"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
