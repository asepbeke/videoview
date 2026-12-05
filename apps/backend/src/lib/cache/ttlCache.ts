interface CacheEntry<T> {
  value: T;
  expiresAt: number;
  dataVersion: number;
}

/**
 * Lightweight in-memory TTL cache with SQLite data_version invalidation support.
 */
export class TtlCache {
  private store = new Map<string, CacheEntry<unknown>>();
  private maxEntries: number;

  constructor(maxEntries = 500) {
    this.maxEntries = maxEntries;
  }

  get<T>(key: string, currentDataVersion: number): T | undefined {
    const entry = this.store.get(key);
    if (!entry) return undefined;

    if (Date.now() > entry.expiresAt || entry.dataVersion !== currentDataVersion) {
      this.store.delete(key);
      return undefined;
    }

    return entry.value as T;
  }

  set<T>(key: string, value: T, ttlMs: number, currentDataVersion: number): void {
    if (this.store.size >= this.maxEntries && !this.store.has(key)) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey !== undefined) {
        this.store.delete(oldestKey);
      }
    }

    this.store.set(key, {
      value,
      expiresAt: Date.now() + ttlMs,
      dataVersion: currentDataVersion
    });
  }

  clear(): void {
    this.store.clear();
  }
}

const globalForCache = globalThis as unknown as {
  __cinelibTtlCache?: TtlCache;
};

export function getApiCache(): TtlCache {
  if (!globalForCache.__cinelibTtlCache) {
    globalForCache.__cinelibTtlCache = new TtlCache(500);
  }
  return globalForCache.__cinelibTtlCache;
}
