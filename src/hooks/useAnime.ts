// Custom hooks for managing anime data
import { useState, useEffect, useCallback } from 'react';
import { animeApi, watchlistApi, handleApiError } from '@/lib/api/client';
import { Anime, PaginatedResponse, AnimeQueryParams, WatchlistData } from '@/types';

// Hook for fetching anime list
export function useAnime(params: AnimeQueryParams = {}) {
  const [data, setData] = useState<PaginatedResponse<Anime> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnime = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await animeApi.getAll(params);
      setData(result);
    } catch (err) {
      setError(handleApiError(err));
    } finally {
      setLoading(false);
    }
  }, [params]);

  useEffect(() => {
    fetchAnime();
  }, [fetchAnime]);

  return {
    data,
    loading,
    error,
    refetch: fetchAnime
  };
}

// Hook for searching anime
export function useAnimeSearch() {
  const [data, setData] = useState<PaginatedResponse<Anime> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = useCallback(async (query: string, params: Omit<AnimeQueryParams, 'sortBy' | 'sortOrder'> = {}) => {
    if (!query.trim()) {
      setData(null);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const result = await animeApi.search(query, params);
      setData(result);
    } catch (err) {
      setError(handleApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  const clearSearch = useCallback(() => {
    setData(null);
    setError(null);
  }, []);

  return {
    data,
    loading,
    error,
    search,
    clearSearch
  };
}

// Hook for managing watchlist
export function useWatchlist() {
  const [watchlist, setWatchlist] = useState<WatchlistData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchWatchlist = useCallback(async (status?: 'plan-to-watch' | 'watching' | 'completed') => {
    try {
      setLoading(true);
      setError(null);
      const result = await watchlistApi.getWatchlist(status);
      setWatchlist(result as WatchlistData);
    } catch (err) {
      setError(handleApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  const addToWatchlist = useCallback(async (animeId: string, status: 'plan-to-watch' | 'watching' | 'completed' = 'plan-to-watch') => {
    try {
      setError(null);
      await watchlistApi.addToWatchlist(animeId, status);
      // Refetch watchlist to update UI
      await fetchWatchlist();
      return true;
    } catch (err) {
      setError(handleApiError(err));
      return false;
    }
  }, [fetchWatchlist]);

  const removeFromWatchlist = useCallback(async (animeId: string) => {
    try {
      setError(null);
      await watchlistApi.removeFromWatchlist(animeId);
      // Refetch watchlist to update UI
      await fetchWatchlist();
      return true;
    } catch (err) {
      setError(handleApiError(err));
      return false;
    }
  }, [fetchWatchlist]);

  const updateWatchlistItem = useCallback(async (animeId: string, status: 'plan-to-watch' | 'watching' | 'completed', rating?: number) => {
    try {
      setError(null);
      await watchlistApi.updateWatchlistItem(animeId, status, rating);
      // Refetch watchlist to update UI
      await fetchWatchlist();
      return true;
    } catch (err) {
      setError(handleApiError(err));
      return false;
    }
  }, [fetchWatchlist]);

  return {
    watchlist,
    loading,
    error,
    fetchWatchlist,
    addToWatchlist,
    removeFromWatchlist,
    updateWatchlistItem
  };
}

// Hook for featured anime (high-rated, popular anime)
export function useFeaturedAnime() {
  const [data, setData] = useState<Anime[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchFeaturedAnime = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Use the new recommendations/trending endpoint with featured type
        const response = await fetch('/api/recommendations/trending?type=featured&limit=6');
        const result = await response.json();
        
        if (result.success) {
          setData(result.data.anime);
        } else {
          throw new Error(result.error?.message || 'Failed to fetch featured anime');
        }
      } catch (err) {
        setError(handleApiError(err));
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedAnime();
  }, []);

  return {
    data,
    loading,
    error
  };
}

// Hook for trending anime (ongoing anime sorted by popularity)
export function useTrendingAnime() {
  const [data, setData] = useState<Anime[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasLoaded, setHasLoaded] = useState(false);

  useEffect(() => {
    const fetchTrendingAnime = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Use the new recommendations/trending endpoint
        const response = await fetch('/api/recommendations/trending?limit=8');
        const result = await response.json();
        
        if (result.success && result.data && result.data.anime) {
          setData(result.data.anime);
        } else if (result.success && Array.isArray(result.data)) {
          // Fallback if data is directly an array
          setData(result.data);
        } else {
          throw new Error(result.error?.message || 'Failed to fetch trending anime');
        }
      } catch (err) {
        setError(handleApiError(err));
      } finally {
        setLoading(false);
        setHasLoaded(true);
      }
    };

    fetchTrendingAnime();
  }, []);

  return {
    data,
    loading,
    error,
    hasLoaded
  };
}

// Hook for personalized recommendations
export function usePersonalizedRecommendations() {
  const [data, setData] = useState<Anime[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRecommendations = useCallback(async (limit: number = 20) => {
    try {
      setLoading(true);
      setError(null);
      
      // Use the new personalized recommendations endpoint
      const response = await fetch(`/api/recommendations?limit=${limit}`);
      const result = await response.json();
      
      if (result.success && Array.isArray(result.data)) {
        setData(result.data);
      } else {
        throw new Error(result.error?.message || 'Failed to fetch recommendations');
      }
    } catch (err) {
      setError(handleApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecommendations();
  }, [fetchRecommendations]);

  return {
    data,
    loading,
    error,
    refetch: fetchRecommendations
  };
}

// Hook for currently airing anime
export function useCurrentlyAiring() {
  const [data, setData] = useState<Record<string, Anime[]> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCurrentlyAiring = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Use the new currently-airing endpoint
        const response = await fetch('/api/currently-airing');
        const result = await response.json();
        
        if (result.success && result.data && result.data.schedule) {
          setData(result.data.schedule);
        } else if (result.success && typeof result.data === 'object') {
          // Fallback if data is directly the schedule object
          setData(result.data);
        } else {
          throw new Error(result.error?.message || 'Failed to fetch currently airing anime');
        }
      } catch (err) {
        setError(handleApiError(err));
      } finally {
        setLoading(false);
      }
    };

    fetchCurrentlyAiring();
  }, []);

  return {
    data,
    loading,
    error
  };
}