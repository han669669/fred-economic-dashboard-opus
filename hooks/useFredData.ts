import { useState, useEffect, useCallback, useRef } from 'react';
import { cache, persistentCache } from '@/lib/cache';

interface FredData {
  indicator: string;
  series: string;
  data: Array<{ date: string; value: number }>;
  latest: number | null;
  percentageChange: number;
}

interface UseFredDataOptions {
  indicators: string[];
  period: string;
  enabled?: boolean;
}

export function useFredData({ indicators, period, enabled = true }: UseFredDataOptions) {
  const [data, setData] = useState<Record<string, FredData | null>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const fetchData = useCallback(async () => {
    if (!enabled || indicators.length === 0) return;

    // Check cache first
    const cacheKey = cache.getCacheKey(indicators, period);
    const cachedData = cache.get(cacheKey) || persistentCache.get(cacheKey);
    
    if (cachedData) {
      setData(cachedData);
      return;
    }

    // Cancel previous request if still pending
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    abortControllerRef.current = new AbortController();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/fred', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ indicators, period }),
        signal: abortControllerRef.current.signal
      });

      if (!response.ok) throw new Error('Failed to fetch data');
      
      const result = await response.json();
      const dataMap: Record<string, FredData | null> = {};
      
      result.results.forEach((item: FredData) => {
        dataMap[item.indicator] = item;
      });

      // Store in both caches
      cache.set(cacheKey, dataMap);
      persistentCache.set(cacheKey, dataMap);
      
      setData(dataMap);
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        console.error('Error fetching FRED data:', err);
        setError('Failed to load economic data');
      }
    } finally {
      setLoading(false);
      abortControllerRef.current = null;
    }
  }, [indicators, period, enabled]);

  useEffect(() => {
    fetchData();

    return () => {
      // Cleanup: abort pending requests
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [fetchData]);

  const refetch = useCallback(() => {
    // Clear cache for this specific request
    const cacheKey = cache.getCacheKey(indicators, period);
    cache.set(cacheKey, null, 0);
    fetchData();
  }, [indicators, period, fetchData]);

  return { data, loading, error, refetch };
}
