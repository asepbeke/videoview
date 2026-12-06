export type PlaybackType = 'direct' | 'hls' | 'dash' | 'embed' | 'external' | 'unsupported';

export interface PlaybackInfo {
  type: PlaybackType;
  streamUrl: string;
  originalUrl: string;
  provider: string;
  isEmbeddable: boolean;
  requiresExternalOpen: boolean;
  notes?: string;
}

export interface VideoRecord {
  id: number;
  postId: string;
  title: string;
  rawTitle?: string;
  thumbnailUrl: string;
  videoUrl: string;
  provider: string;
  linkName?: string;
  username: string;
  sourcePage?: string;
  pageNumber?: number;
  createdAt: string;
  favoritedAt?: string;
  playback?: PlaybackInfo;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  pagination?: PaginationMeta;
  error?: string;
}

/**
 * Forensically classifies video URLs into reliable streaming categories
 */
export function classifyPlaybackUrl(url: string, provider: string): PlaybackInfo {
  const cleanUrl = (url || '').trim();
  const lowerUrl = cleanUrl.toLowerCase();
  const lowerProvider = (provider || '').toLowerCase();

  // 1. Direct video files
  if (lowerUrl.endsWith('.mp4') || lowerUrl.includes('.mp4?')) {
    return {
      type: 'direct',
      streamUrl: cleanUrl,
      originalUrl: cleanUrl,
      provider,
      isEmbeddable: true,
      requiresExternalOpen: false,
      notes: 'Direct MP4 stream playable in native video player'
    };
  }

  // 2. HLS stream (.m3u8)
  if (lowerUrl.endsWith('.m3u8') || lowerUrl.includes('.m3u8?')) {
    return {
      type: 'hls',
      streamUrl: cleanUrl,
      originalUrl: cleanUrl,
      provider,
      isEmbeddable: true,
      requiresExternalOpen: false,
      notes: 'HTTP Live Streaming (HLS) protocol'
    };
  }

  // 3. Vidara network (vidara.to, vidara.so, vidaraa.cc)
  if (lowerProvider.includes('vidara.to') || lowerProvider.includes('vidara.so') || lowerProvider.includes('vidaraa.cc')) {
    const embedUrl = cleanUrl.replace('/v/', '/e/');
    return {
      type: 'embed',
      streamUrl: embedUrl,
      originalUrl: cleanUrl,
      provider,
      isEmbeddable: true,
      requiresExternalOpen: false,
      notes: 'Vidara player responsive iframe'
    };
  }

  // 4. Playmogo / DoodStream embed
  if (lowerProvider.includes('playmogo.com')) {
    return {
      type: 'embed',
      streamUrl: cleanUrl,
      originalUrl: cleanUrl,
      provider,
      isEmbeddable: true,
      requiresExternalOpen: false,
      notes: 'Playmogo/DoodStream iframe player'
    };
  }

  // 5. Default fallback to external or embed attempt
  if (cleanUrl.startsWith('http')) {
    return {
      type: 'external',
      streamUrl: cleanUrl,
      originalUrl: cleanUrl,
      provider,
      isEmbeddable: false,
      requiresExternalOpen: true,
      notes: 'Web page format; open directly on host provider'
    };
  }

  return {
    type: 'unsupported',
    streamUrl: cleanUrl,
    originalUrl: cleanUrl,
    provider,
    isEmbeddable: false,
    requiresExternalOpen: true,
    notes: 'Unrecognized URL scheme'
  };
}
