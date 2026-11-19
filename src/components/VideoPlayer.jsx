import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, Maximize2, Minimize2, Bookmark, Share2, 
  ExternalLink, Moon, Sun, Monitor, AlertCircle, RefreshCw, 
  Sparkles, Check, User, Calendar 
} from 'lucide-react';
import { isFavorite, toggleFavorite, addToHistory } from '../utils/storage';
import { getEmbedUrl, getProviderBadgeStyle, formatDate } from '../utils/videoHelper';
import VideoCard from './VideoCard';

export default function VideoPlayer({ 
  video, 
  relatedVideos = [], 
  onBack, 
  onSelectVideo 
}) {
  const [favorite, setFavorite] = useState(false);
  const [copied, setCopied] = useState(false);
  const [theaterMode, setTheaterMode] = useState(false);
  const [cinemaLights, setCinemaLights] = useState(false);
  const [embedError, setEmbedError] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);

  const containerRef = useRef(null);

  useEffect(() => {
    if (video) {
      setFavorite(isFavorite(video.id));
      addToHistory(video);
      setEmbedError(false);
      setIframeKey(k => k + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [video?.id]);

  // Keyboard shortcuts (F for fullscreen, T for theater mode, Esc to back)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      if (e.key === 't' || e.key === 'T') {
        setTheaterMode(prev => !prev);
      } else if (e.key === 'l' || e.key === 'L') {
        setCinemaLights(prev => !prev);
      } else if (e.key === 'Escape') {
        if (cinemaLights) {
          setCinemaLights(false);
        } else if (theaterMode) {
          setTheaterMode(false);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [cinemaLights, theaterMode]);

  if (!video) return null;

  const embedUrl = getEmbedUrl(video);
  const badgeStyle = getProviderBadgeStyle(video.provider);
  const isDirectFile = video.videoUrl && (
    video.videoUrl.endsWith('.mp4') || 
    video.videoUrl.endsWith('.webm') || 
    video.videoUrl.endsWith('.m3u8')
  );

  const handleFavoriteToggle = () => {
    const status = toggleFavorite(video);
    setFavorite(status);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(err => {
        console.error('Error attempting fullscreen:', err);
      });
    } else {
      document.exitFullscreen();
    }
  };

  return (
    <div className={`relative min-h-screen transition-colors duration-500 ${cinemaLights ? 'bg-black' : ''}`}>
      
      {/* Cinema Lights Dark Overlay */}
      {cinemaLights && (
        <div 
          onClick={() => setCinemaLights(false)}
          className="fixed inset-0 bg-black/90 backdrop-blur-md z-40 cursor-pointer"
          title="Click to turn lights back on (or press L/Esc)"
        />
      )}

      <div className={`mx-auto px-4 sm:px-6 transition-all duration-300 ${
        theaterMode ? 'max-w-[98%] sm:max-w-[95%]' : 'max-w-6xl'
      } relative z-40 pt-4 pb-16`}>

        {/* Top Control Header */}
        <div className="flex items-center justify-between gap-4 mb-4">
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-surface border border-white/10 text-slate-300 hover:text-white hover:bg-white/10 transition-all text-xs sm:text-sm font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Library</span>
          </button>

          {/* Player controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCinemaLights(!cinemaLights)}
              className={`p-2 rounded-xl border transition-all ${
                cinemaLights 
                  ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' 
                  : 'bg-surface text-slate-300 border-white/10 hover:text-white hover:bg-white/10'
              }`}
              title="Toggle Cinema Lights (Key: L)"
            >
              {cinemaLights ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              onClick={() => setTheaterMode(!theaterMode)}
              className={`p-2 rounded-xl border transition-all hidden sm:flex ${
                theaterMode 
                  ? 'bg-indigo-600/30 text-indigo-400 border-indigo-500/40' 
                  : 'bg-surface text-slate-300 border-white/10 hover:text-white hover:bg-white/10'
              }`}
              title="Toggle Theater Mode (Key: T)"
            >
              <Monitor className="w-4 h-4" />
            </button>

            <button
              onClick={handleFavoriteToggle}
              className={`p-2 rounded-xl border transition-all ${
                favorite 
                  ? 'bg-indigo-600 text-white border-indigo-500 shadow-glow' 
                  : 'bg-surface text-slate-300 border-white/10 hover:text-white hover:bg-white/10'
              }`}
              title={favorite ? 'Remove from favorites' : 'Add to favorites'}
            >
              <Bookmark className={`w-4 h-4 ${favorite ? 'fill-current' : ''}`} />
            </button>

            <button
              onClick={handleCopyLink}
              className="p-2 rounded-xl bg-surface border border-white/10 text-slate-300 hover:text-white hover:bg-white/10 transition-all"
              title="Copy share link"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Video Player Display Container */}
        <div 
          ref={containerRef}
          className="relative aspect-video w-full rounded-2xl overflow-hidden bg-black border border-white/10 shadow-2xl group"
        >
          {isDirectFile ? (
            /* HTML5 Native Video Player */
            <video
              src={video.videoUrl}
              controls
              autoPlay
              className="w-full h-full object-contain"
            />
          ) : embedUrl && !embedError ? (
            /* Embedded Iframe Player */
            <iframe
              key={iframeKey}
              src={embedUrl}
              title={video.title}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
              allowFullScreen
              onError={() => setEmbedError(true)}
            />
          ) : (
            /* Error & Fallback Container */
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-slate-950/90 text-slate-300">
              <AlertCircle className="w-12 h-12 text-amber-400 mb-3" />
              <h3 className="text-lg font-bold text-white mb-2">Embed Player Restricted or Blocked</h3>
              <p className="text-sm text-slate-400 max-w-md mb-6">
                Provider <span className="text-indigo-400 font-semibold">{video.provider}</span> may prevent in-browser frame embedding due to CORS/X-Frame policies.
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href={video.videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-sm hover:bg-indigo-500 shadow-glow"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Open Directly on {video.provider}</span>
                </a>
                <button
                  onClick={() => {
                    setEmbedError(false);
                    setIframeKey(k => k + 1);
                  }}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 text-white hover:bg-white/20 text-sm font-medium"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Retry Player</span>
                </button>
              </div>
            </div>
          )}

          {/* Fullscreen Overlay Button on Hover */}
          <button
            onClick={handleFullscreen}
            className="absolute bottom-4 right-4 p-2 rounded-lg bg-black/60 hover:bg-black/90 text-white backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity z-20"
            title="Toggle Fullscreen"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>

        {/* Video Information Panel */}
        <div className="glass-panel rounded-2xl p-6 mt-6 border border-white/10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold uppercase border backdrop-blur-md ${badgeStyle}`}>
                  {video.provider}
                </span>
                <span className="text-xs px-2 py-0.5 rounded bg-white/5 font-mono text-slate-400">
                  ID: #{video.id}
                </span>
                {video.linkName && video.linkName !== video.videoUrl && (
                  <span className="text-xs text-indigo-300 font-mono">
                    [{video.linkName}]
                  </span>
                )}
              </div>

              <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                {video.title}
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-400 pt-1">
                <div className="flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Curator: <strong className="text-slate-200">{video.username || 'Anonymous'}</strong></span>
                </div>
                <span>•</span>
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Added: {formatDate(video.createdAt)}</span>
                </div>
              </div>
            </div>

            {/* External Links */}
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={video.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 hover:text-white text-xs sm:text-sm font-medium border border-white/5 transition-all"
              >
                <span>Direct Host Link</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              {video.sourcePage && (
                <a
                  href={video.sourcePage}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-slate-200 text-xs sm:text-sm font-medium border border-white/5 transition-all"
                >
                  <span>Thread Page</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

          </div>
        </div>

        {/* Related Suggestions Row */}
        {relatedVideos && relatedVideos.length > 0 && (
          <div className="mt-12">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <h2 className="text-lg font-bold text-white tracking-tight">Related Releases</h2>
              </div>
              <span className="text-xs text-slate-500 font-mono">From {video.provider} & {video.username}</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {relatedVideos.map((item) => (
                <VideoCard
                  key={item.id}
                  video={item}
                  compact={true}
                  onSelect={onSelectVideo}
                />
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
