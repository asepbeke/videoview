import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import LibraryPage from './pages/LibraryPage';
import FavoritesPage from './pages/FavoritesPage';
import HistoryPage from './pages/HistoryPage';
import StatsPage from './pages/StatsPage';
import VideoPlayer from './components/VideoPlayer';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [relatedVideos, setRelatedVideos] = useState([]);
  const [libraryFilterProvider, setLibraryFilterProvider] = useState('');
  const [librarySearchTerm, setLibrarySearchTerm] = useState('');

  // Handle URL hash / query routing on initial load (e.g. ?v=123 or #watch-123)
  useEffect(() => {
    const handleUrlChange = () => {
      const params = new URLSearchParams(window.location.search);
      const vId = params.get('v') || (window.location.hash.startsWith('#watch-') ? window.location.hash.replace('#watch-', '') : null);
      if (vId) {
        fetchVideoDetails(vId);
      }
    };

    handleUrlChange();
    window.addEventListener('popstate', handleUrlChange);
    return () => window.removeEventListener('popstate', handleUrlChange);
  }, []);

  const fetchVideoDetails = (id) => {
    fetch(`/api/videos/${id}`)
      .then(res => res.json())
      .then(res => {
        if (res.success) {
          setSelectedVideo(res.data.video);
          setRelatedVideos(res.data.related || []);
        }
      })
      .catch(err => console.error('Error fetching video details:', err));
  };

  const handleSelectVideo = (video) => {
    setSelectedVideo(video);
    // Push state to browser history
    window.history.pushState(null, '', `?v=${video.id}`);
    // Fetch related videos
    fetchVideoDetails(video.id);
  };

  const handleBackFromPlayer = () => {
    setSelectedVideo(null);
    window.history.pushState(null, '', window.location.pathname);
  };

  const handleSearchSubmit = (term) => {
    setLibrarySearchTerm(term);
    setSelectedVideo(null);
    setActiveTab('library');
  };

  const handleNavigateToLibrary = (provider = '', search = '') => {
    setLibraryFilterProvider(provider);
    setLibrarySearchTerm(search);
    setSelectedVideo(null);
    setActiveTab('library');
  };

  return (
    <div className="min-h-screen bg-[#07090e] text-slate-100 flex flex-col font-sans">
      
      {/* Global Navigation Bar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setSelectedVideo(null);
          setActiveTab(tab);
          window.history.pushState(null, '', window.location.pathname);
        }}
        onSearchSubmit={handleSearchSubmit}
        initialSearch={librarySearchTerm}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        {selectedVideo ? (
          <VideoPlayer
            video={selectedVideo}
            relatedVideos={relatedVideos}
            onBack={handleBackFromPlayer}
            onSelectVideo={handleSelectVideo}
          />
        ) : (
          <>
            {activeTab === 'home' && (
              <HomePage
                onSelectVideo={handleSelectVideo}
                onNavigateToLibrary={handleNavigateToLibrary}
              />
            )}

            {activeTab === 'library' && (
              <LibraryPage
                onSelectVideo={handleSelectVideo}
                initialProvider={libraryFilterProvider}
                initialSearch={librarySearchTerm}
              />
            )}

            {activeTab === 'favorites' && (
              <FavoritesPage
                onSelectVideo={handleSelectVideo}
                onNavigateToLibrary={() => handleNavigateToLibrary()}
              />
            )}

            {activeTab === 'history' && (
              <HistoryPage
                onSelectVideo={handleSelectVideo}
                onNavigateToLibrary={() => handleNavigateToLibrary()}
              />
            )}

            {activeTab === 'stats' && (
              <StatsPage />
            )}
          </>
        )}
      </main>

      {/* Cinematic Minimalist Footer */}
      <footer className="border-t border-white/5 py-8 mt-16 bg-surface/50 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-400">CineLib Video Library</span>
            <span>•</span>
            <span>High-performance SQLite Streaming Engine</span>
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <button onClick={() => { setSelectedVideo(null); setActiveTab('home'); }} className="hover:text-white">Discover</button>
            <button onClick={() => { setSelectedVideo(null); setActiveTab('library'); }} className="hover:text-white">Catalog</button>
            <button onClick={() => { setSelectedVideo(null); setActiveTab('stats'); }} className="hover:text-white">Analytics</button>
          </div>
        </div>
      </footer>

    </div>
  );
}
