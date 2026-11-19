/**
 * Resolves embed URL for different provider structures
 */
export function getEmbedUrl(video) {
  if (!video) return '';
  if (video.embedUrl) return video.embedUrl;
  
  const url = video.videoUrl || '';
  const provider = (video.provider || '').toLowerCase();

  if (provider.includes('vidara.to') || provider.includes('vidara.so')) {
    return url.replace('/v/', '/e/');
  }
  if (provider.includes('vidaraa.cc')) {
    return url.replace('/v/', '/e/');
  }
  return url;
}

/**
 * Returns stylish color classes for providers
 */
export function getProviderBadgeStyle(provider) {
  const p = (provider || '').toLowerCase();
  if (p.includes('vidara.to')) {
    return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
  }
  if (p.includes('vidara.so')) {
    return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
  }
  if (p.includes('playmogo.com')) {
    return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20';
  }
  return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
}

/**
 * Formats date into readable string
 */
export function formatDate(dateStr) {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr.replace(' ', 'T'));
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  } catch (e) {
    return dateStr;
  }
}

/**
 * Fallback placeholder image SVG for broken thumbnails
 */
export const FALLBACK_THUMBNAIL = "data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22640%22%20height%3D%22360%22%20viewBox%3D%220%200%20640%20360%22%3E%3Crect%20fill%3D%22%230f1420%22%20width%3D%22640%22%20height%3D%22360%22%2F%3E%3Cpath%20d%3D%22M295%20150l60%2030-60%2030z%22%20fill%3D%22%23475569%22%2F%3E%3Ctext%20x%3D%2250%25%22%20y%3D%2265%25%22%20dominant-baseline%3D%22middle%22%20text-anchor%3D%22middle%22%20fill%3D%22%2364748b%22%20font-family%3D%22sans-serif%22%20font-size%3D%2216%22%3ECineLib%20Media%3C%2Ftext%3E%3C%2Fsvg%3E";
