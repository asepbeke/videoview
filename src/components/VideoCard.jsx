import React, { useState } from 'react';
import { Play, Bookmark, Clock, User, ExternalLink } from 'lucide-react';
import { isFavorite, toggleFavorite } from '../utils/storage';
import { getProviderBadgeStyle, formatDate, FALLBACK_THUMBNAIL } from '../utils/videoHelper';

export default function VideoCard({ video, onSelect, compact = false, layout = 'portrait' }) {
  const [favorite, setFavorite] = useState(() => isFavorite(video.id));
  const [imgError, setImgError] = useState(false);

  const handleFavoriteClick = (e) => {
    e.stopPropagation();
    const newStatus = toggleFavorite(video);
    setFavorite(newStatus);
  };

  const handleImageError = () => {
    setImgError(true);
  };

  const badgeStyle = getProviderBadgeStyle(video.provider);
  const formattedDate = formatDate(video.createdAt);

  return (
    <div 
      onClick={() => onSelect(video)}
      className="group relative flex flex-col bg-surface rounded-2xl overflow-hidden border border-white/5 hover:border-indigo-500/40 hover:shadow-glow transition-all duration-300 cursor-pointer"
    >
      {/* Thumbnail: Portrait aspect-[2/3] or Landscape aspect-video */}
      <div className={`relative w-full overflow-hidden bg-slate-900 ${layout === 'portrait' ? 'aspect-[2/3]' : 'aspect-video'}`}>
        <img
          src={imgError || !video.thumbnailUrl ? FALLBACK_THUMBNAIL : video.thumbnailUrl}
          alt={video.title}
          loading="lazy"
          onError={handleImageError}
          className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500 ease-out"
        />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#07090e] via-transparent to-black/20 opacity-80 group-hover:opacity-60 transition-opacity" />

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
          <span className={`px-2 py-0.5 rounded-md text-[10px] font-semibold tracking-wide uppercase border backdrop-blur-md pointer-events-auto ${badgeStyle}`}>
            {video.provider}
          </span>
          <button
            onClick={handleFavoriteClick}
            className={`p-1.5 rounded-full backdrop-blur-md transition-all duration-200 pointer-events-auto ${
              favorite 
                ? 'bg-indigo-600 text-white shadow-glow' 
                : 'bg-black/50 text-slate-300 hover:text-white hover:bg-black/80'
            }`}
            title={favorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            <Bookmark className={`w-3.5 h-3.5 ${favorite ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Hover Center Play Button */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="w-12 h-12 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-glow-purple transform scale-75 group-hover:scale-100 transition-transform duration-300">
            <Play className="w-5 h-5 fill-current ml-0.5" />
          </div>
        </div>

        {/* Bottom Timestamp overlay */}
        {formattedDate && (
          <div className="absolute bottom-2 right-2.5 px-2 py-0.5 rounded bg-black/70 backdrop-blur-sm text-[10px] text-slate-300 font-mono flex items-center gap-1">
            <Clock className="w-2.5 h-2.5" />
            <span>{formattedDate}</span>
          </div>
        )}
      </div>

      {/* Video Info Body */}
      <div className={`flex flex-col p-3 flex-1 justify-between ${compact ? 'gap-1' : 'gap-1.5'}`}>
        <div>
          <h3 
            className="text-xs sm:text-sm font-semibold text-slate-100 line-clamp-2 leading-snug group-hover:text-indigo-300 transition-colors"
            title={video.title}
          >
            {video.title}
          </h3>
        </div>

        {/* Sub-info: Uploader */}
        <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-white/5">
          <div className="flex items-center gap-1.5 truncate">
            <User className="w-3 h-3 text-slate-500 shrink-0" />
            <span className="truncate hover:text-slate-300">{video.username || 'Anonymous'}</span>
          </div>
          <span className="text-[10px] font-mono text-slate-500 shrink-0">#{video.id}</span>
        </div>
      </div>
    </div>
  );
}
