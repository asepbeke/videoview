// LocalStorage keys
const FAVORITES_KEY = 'cinelib_favorites';
const HISTORY_KEY = 'cinelib_watch_history';

export function getFavorites() {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Error reading favorites:', e);
    return [];
  }
}

export function isFavorite(id) {
  const favs = getFavorites();
  return favs.some(item => item.id === id);
}

export function toggleFavorite(video) {
  if (!video || !video.id) return false;
  const favs = getFavorites();
  const exists = favs.some(item => item.id === video.id);
  let updated;
  if (exists) {
    updated = favs.filter(item => item.id !== video.id);
  } else {
    updated = [video, ...favs];
  }
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event('cinelib_storage_update'));
  } catch (e) {
    console.error('Error saving favorite:', e);
  }
  return !exists;
}

export function getHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Error reading watch history:', e);
    return [];
  }
}

export function addToHistory(video) {
  if (!video || !video.id) return;
  const history = getHistory();
  const filtered = history.filter(item => item.id !== video.id);
  const updated = [
    { ...video, watchedAt: new Date().toISOString() },
    ...filtered
  ].slice(0, 50); // limit to last 50 watched
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event('cinelib_storage_update'));
  } catch (e) {
    console.error('Error saving history:', e);
  }
}

export function removeFromHistory(id) {
  const history = getHistory().filter(item => item.id !== id);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    window.dispatchEvent(new Event('cinelib_storage_update'));
  } catch (e) {}
}

export function clearHistory() {
  try {
    localStorage.removeItem(HISTORY_KEY);
    window.dispatchEvent(new Event('cinelib_storage_update'));
  } catch (e) {}
}
