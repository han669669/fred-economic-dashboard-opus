// Cache implementation for FRED API data
interface CacheItem {
  data: any;
  timestamp: number;
  ttl: number;
}

class DataCache {
  private cache: Map<string, CacheItem> = new Map();
  private readonly DEFAULT_TTL = 5 * 60 * 1000; // 5 minutes

  set(key: string, data: any, ttl: number = this.DEFAULT_TTL): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    });
  }

  get(key: string): any | null {
    const item = this.cache.get(key);
    
    if (!item) return null;
    
    const isExpired = Date.now() - item.timestamp > item.ttl;
    
    if (isExpired) {
      this.cache.delete(key);
      return null;
    }
    
    return item.data;
  }

  clear(): void {
    this.cache.clear();
  }

  getCacheKey(indicators: string[], period: string): string {
    return `${indicators.sort().join(',')}_${period}`;
  }
}

export const cache = new DataCache();

// Local Storage cache for persistent data
export const persistentCache = {
  set(key: string, data: any): void {
    try {
      const item = {
        data,
        timestamp: Date.now(),
        ttl: 15 * 60 * 1000 // 15 minutes for persistent cache
      };
      localStorage.setItem(`fred_cache_${key}`, JSON.stringify(item));
    } catch (e) {
      console.warn('Failed to save to localStorage:', e);
    }
  },

  get(key: string): any | null {
    try {
      const item = localStorage.getItem(`fred_cache_${key}`);
      if (!item) return null;
      
      const parsed = JSON.parse(item);
      const isExpired = Date.now() - parsed.timestamp > parsed.ttl;
      
      if (isExpired) {
        localStorage.removeItem(`fred_cache_${key}`);
        return null;
      }
      
      return parsed.data;
    } catch (e) {
      console.warn('Failed to read from localStorage:', e);
      return null;
    }
  },

  clear(): void {
    const keys = Object.keys(localStorage);
    keys.forEach(key => {
      if (key.startsWith('fred_cache_')) {
        localStorage.removeItem(key);
      }
    });
  }
};
