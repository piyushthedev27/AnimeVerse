'use client';

import React, { createContext, useContext, useReducer, useCallback, useEffect, useRef } from 'react';
import { useUser } from '@clerk/nextjs';
import { Anime, WatchlistItemWithAnime } from '@/types';

// State interface
interface AppState {
  // Anime data
  allAnime: Anime[];
  trendingAnime: Anime[];
  personalizedRecommendations: Anime[];
  currentlyAiring: Record<string, Anime[]>;
  searchResults: {
    data: Anime[];
    total: number;
    query: string;
  } | null;

  // Watchlist data
  watchlist: {
    items: WatchlistItemWithAnime[];
    totalCount: number;
    statusCounts: {
      'plan-to-watch': number;
      'watching': number;
      'completed': number;
    };
  } | null;

  
  // UI state
  activeSection: string;
  searchQuery: string;
  loading: {
    anime: boolean;
    trending: boolean;
    recommendations: boolean;
    currentlyAiring: boolean;
    watchlist: boolean;
    search: boolean;
  };
  errors: {
    anime: string | null;
    trending: string | null;
    recommendations: string | null;
    currentlyAiring: string | null;
    watchlist: string | null;
    search: string | null;
  };

  // User preferences
  userPreferences: {
    favoriteGenres: string[];
    preferredRating: number;
    theme: 'dark' | 'light';
  };
}

// Action types
type AppAction =
  | { type: 'SET_ACTIVE_SECTION'; payload: string }
  | { type: 'SET_SEARCH_QUERY'; payload: string }
  | { type: 'SET_LOADING'; payload: { key: keyof AppState['loading']; value: boolean } }
  | { type: 'SET_ERROR'; payload: { key: keyof AppState['errors']; value: string | null } }
  | { type: 'SET_ALL_ANIME'; payload: Anime[] }
  | { type: 'SET_TRENDING_ANIME'; payload: Anime[] }
  | { type: 'SET_PERSONALIZED_RECOMMENDATIONS'; payload: Anime[] }
  | { type: 'SET_CURRENTLY_AIRING'; payload: Record<string, Anime[]> }
  | { type: 'SET_SEARCH_RESULTS'; payload: { data: Anime[]; total: number; query: string } }
  | { type: 'CLEAR_SEARCH_RESULTS' }
  | { type: 'SET_WATCHLIST'; payload: WatchlistItemWithAnime[] }
  | { type: 'ADD_TO_WATCHLIST_OPTIMISTIC'; payload: { anime: Anime; status: string } }
  | { type: 'REMOVE_FROM_WATCHLIST_OPTIMISTIC'; payload: string }
  | { type: 'UPDATE_WATCHLIST_STATUS_OPTIMISTIC'; payload: { animeId: string; status: string } }
  | { type: 'UPDATE_WATCHLIST_RATING_OPTIMISTIC'; payload: { animeId: string; rating: number } }
  | { type: 'ROLLBACK_WATCHLIST_OPTIMISTIC'; payload: WatchlistItemWithAnime[] }
  | { type: 'SET_USER_PREFERENCES'; payload: Partial<AppState['userPreferences']> };

// Initial state
const initialState: AppState = {
  allAnime: [],
  trendingAnime: [],
  personalizedRecommendations: [],
  currentlyAiring: {},
  searchResults: null,
  watchlist: null,
  activeSection: 'home',
  searchQuery: '',
  loading: {
    anime: false,
    trending: false,
    recommendations: false,
    currentlyAiring: false,
    watchlist: false,
    search: false,
  },
  errors: {
    anime: null,
    trending: null,
    recommendations: null,
    currentlyAiring: null,
    watchlist: null,
    search: null,
  },
  userPreferences: {
    favoriteGenres: [],
    preferredRating: 7.0,
    theme: 'dark',
  },
};

// Reducer
function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_ACTIVE_SECTION':
      return { ...state, activeSection: action.payload };

    case 'SET_SEARCH_QUERY':
      return { ...state, searchQuery: action.payload };

    case 'SET_LOADING':
      return {
        ...state,
        loading: { ...state.loading, [action.payload.key]: action.payload.value },
      };

    case 'SET_ERROR':
      return {
        ...state,
        errors: { ...state.errors, [action.payload.key]: action.payload.value },
      };

    case 'SET_ALL_ANIME':
      return { ...state, allAnime: action.payload };

    case 'SET_TRENDING_ANIME':
      return { ...state, trendingAnime: action.payload };

    case 'SET_PERSONALIZED_RECOMMENDATIONS':
      return { ...state, personalizedRecommendations: action.payload };

    case 'SET_CURRENTLY_AIRING':
      return { ...state, currentlyAiring: action.payload };

    case 'SET_SEARCH_RESULTS':
      return { ...state, searchResults: action.payload };

    case 'CLEAR_SEARCH_RESULTS':
      return { ...state, searchResults: null, searchQuery: '' };

    case 'SET_WATCHLIST':
      const statusCounts = action.payload.reduce(
        (counts, item) => {
          counts[item.status as keyof typeof counts]++;
          return counts;
        },
        { 'plan-to-watch': 0, 'watching': 0, 'completed': 0 }
      );

      return {
        ...state,
        watchlist: {
          items: action.payload,
          totalCount: action.payload.length,
          statusCounts,
        },
      };

    case 'ADD_TO_WATCHLIST_OPTIMISTIC':
      if (!state.watchlist) return state;
      
      const newItem: WatchlistItemWithAnime = {
        _id: `temp-${Date.now()}`,
        userId: 'current-user',
        animeId: action.payload.anime,
        status: action.payload.status as 'plan-to-watch' | 'watching' | 'completed',
        addedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const newItems = [...state.watchlist.items, newItem];
      const newStatusCounts = { ...state.watchlist.statusCounts };
      newStatusCounts[action.payload.status as keyof typeof newStatusCounts]++;

      return {
        ...state,
        watchlist: {
          items: newItems,
          totalCount: newItems.length,
          statusCounts: newStatusCounts,
        },
      };

    case 'REMOVE_FROM_WATCHLIST_OPTIMISTIC':
      if (!state.watchlist) return state;
      
      const filteredItems = state.watchlist.items.filter(
        item => item.animeId._id !== action.payload
      );
      
      const removedItem = state.watchlist.items.find(
        item => item.animeId._id === action.payload
      );
      
      const updatedStatusCounts = { ...state.watchlist.statusCounts };
      if (removedItem) {
        updatedStatusCounts[removedItem.status as keyof typeof updatedStatusCounts]--;
      }

      return {
        ...state,
        watchlist: {
          items: filteredItems,
          totalCount: filteredItems.length,
          statusCounts: updatedStatusCounts,
        },
      };

    case 'UPDATE_WATCHLIST_STATUS_OPTIMISTIC':
      if (!state.watchlist) return state;
      
      const updatedItems = state.watchlist.items.map(item => {
        if (item.animeId._id === action.payload.animeId) {
          return { ...item, status: action.payload.status as 'plan-to-watch' | 'watching' | 'completed' };
        }
        return item;
      });

      // Recalculate status counts
      const recalculatedCounts = updatedItems.reduce(
        (counts, item) => {
          counts[item.status as keyof typeof counts]++;
          return counts;
        },
        { 'plan-to-watch': 0, 'watching': 0, 'completed': 0 }
      );

      return {
        ...state,
        watchlist: {
          items: updatedItems,
          totalCount: updatedItems.length,
          statusCounts: recalculatedCounts,
        },
      };

    case 'UPDATE_WATCHLIST_RATING_OPTIMISTIC':
      if (!state.watchlist) return state;
      
      const ratingUpdatedItems = state.watchlist.items.map(item => {
        if (item.animeId._id === action.payload.animeId) {
          return { ...item, rating: action.payload.rating };
        }
        return item;
      });

      return {
        ...state,
        watchlist: {
          ...state.watchlist,
          items: ratingUpdatedItems,
        },
      };

    case 'ROLLBACK_WATCHLIST_OPTIMISTIC':
      const rollbackStatusCounts = action.payload.reduce(
        (counts, item) => {
          counts[item.status as keyof typeof counts]++;
          return counts;
        },
        { 'plan-to-watch': 0, 'watching': 0, 'completed': 0 }
      );

      return {
        ...state,
        watchlist: {
          items: action.payload,
          totalCount: action.payload.length,
          statusCounts: rollbackStatusCounts,
        },
      };

    case 'SET_USER_PREFERENCES':
      return {
        ...state,
        userPreferences: { ...state.userPreferences, ...action.payload },
      };

    default:
      return state;
  }
}

// Context
interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  
  // Helper functions
  setActiveSection: (section: string) => void;
  setSearchQuery: (query: string) => void;
  clearSearch: () => void;
  
  // Data fetching functions
  fetchTrendingAnime: () => Promise<void>;
  fetchPersonalizedRecommendations: () => Promise<void>;
  fetchCurrentlyAiring: () => Promise<void>;
  fetchWatchlist: () => Promise<void>;
  searchAnime: (query: string) => Promise<void>;
  
  // Watchlist functions with optimistic updates
  addToWatchlistOptimistic: (anime: Anime, status?: string) => Promise<boolean>;
  removeFromWatchlistOptimistic: (animeId: string) => Promise<boolean>;
  updateWatchlistStatusOptimistic: (animeId: string, status: string) => Promise<boolean>;
  updateWatchlistRatingOptimistic: (animeId: string, rating: number) => Promise<boolean>;
  
  // Utility functions
  isAnimeInWatchlist: (animeId: string) => boolean;
  getWatchlistStatus: (animeId: string) => 'plan-to-watch' | 'watching' | 'completed' | undefined;
  getWatchlistRating: (animeId: string) => number | undefined;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Provider component
export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const { isSignedIn } = useUser();
  const fetchingWatchlistRef = useRef(false);
  const fetchingRecommendationsRef = useRef(false);

  // Helper functions
  const setActiveSection = useCallback((section: string) => {
    dispatch({ type: 'SET_ACTIVE_SECTION', payload: section });
  }, []);

  const setSearchQuery = useCallback((query: string) => {
    dispatch({ type: 'SET_SEARCH_QUERY', payload: query });
  }, []);

  const clearSearch = useCallback(() => {
    dispatch({ type: 'CLEAR_SEARCH_RESULTS' });
  }, []);

  // Data fetching functions
  const fetchTrendingAnime = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: { key: 'trending', value: true } });
    dispatch({ type: 'SET_ERROR', payload: { key: 'trending', value: null } });

    try {
      const response = await fetch('/api/recommendations/trending?limit=8');
      const result = await response.json();

      if (result.success && result.data && result.data.anime) {
        dispatch({ type: 'SET_TRENDING_ANIME', payload: result.data.anime });
      } else {
        throw new Error(result.error?.message || 'Failed to fetch trending anime');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch trending anime';
      dispatch({ type: 'SET_ERROR', payload: { key: 'trending', value: errorMessage } });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: { key: 'trending', value: false } });
    }
  }, []);

  const fetchPersonalizedRecommendations = useCallback(async () => {
    if (!isSignedIn) return;

    // Prevent multiple simultaneous calls
    if (fetchingRecommendationsRef.current) {
      console.log('fetchPersonalizedRecommendations: Already fetching, skipping...');
      return;
    }

    fetchingRecommendationsRef.current = true;
    dispatch({ type: 'SET_LOADING', payload: { key: 'recommendations', value: true } });
    dispatch({ type: 'SET_ERROR', payload: { key: 'recommendations', value: null } });

    try {
      const response = await fetch('/api/recommendations?limit=20');
      const result = await response.json();

      if (result.success && Array.isArray(result.data)) {
        dispatch({ type: 'SET_PERSONALIZED_RECOMMENDATIONS', payload: result.data });
      } else {
        throw new Error(result.error?.message || 'Failed to fetch recommendations');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch recommendations';
      dispatch({ type: 'SET_ERROR', payload: { key: 'recommendations', value: errorMessage } });
    } finally {
      fetchingRecommendationsRef.current = false;
      dispatch({ type: 'SET_LOADING', payload: { key: 'recommendations', value: false } });
    }
  }, [isSignedIn]);

  const fetchCurrentlyAiring = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: { key: 'currentlyAiring', value: true } });
    dispatch({ type: 'SET_ERROR', payload: { key: 'currentlyAiring', value: null } });

    try {
      const response = await fetch('/api/currently-airing');
      const result = await response.json();

      if (result.success && result.data && result.data.schedule) {
        dispatch({ type: 'SET_CURRENTLY_AIRING', payload: result.data.schedule });
      } else {
        throw new Error(result.error?.message || 'Failed to fetch currently airing anime');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch currently airing anime';
      dispatch({ type: 'SET_ERROR', payload: { key: 'currentlyAiring', value: errorMessage } });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: { key: 'currentlyAiring', value: false } });
    }
  }, []);

  const fetchWatchlist = useCallback(async () => {
    if (!isSignedIn) return;

    // Prevent multiple simultaneous calls using ref
    if (fetchingWatchlistRef.current) {
      console.log('fetchWatchlist: Already fetching, skipping...');
      return;
    }

    fetchingWatchlistRef.current = true;
    console.log('fetchWatchlist: Starting fetch...');
    
    dispatch({ type: 'SET_LOADING', payload: { key: 'watchlist', value: true } });
    dispatch({ type: 'SET_ERROR', payload: { key: 'watchlist', value: null } });

    try {
      const response = await fetch('/api/watchlist');
      const result = await response.json();

      if (result.success && result.data && result.data.items) {
        dispatch({ type: 'SET_WATCHLIST', payload: result.data.items });
        console.log('fetchWatchlist: Success, loaded', result.data.items.length, 'items');
      } else {
        throw new Error(result.error?.message || 'Failed to fetch watchlist');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch watchlist';
      console.error('fetchWatchlist: Error:', errorMessage);
      dispatch({ type: 'SET_ERROR', payload: { key: 'watchlist', value: errorMessage } });
    } finally {
      fetchingWatchlistRef.current = false;
      dispatch({ type: 'SET_LOADING', payload: { key: 'watchlist', value: false } });
      console.log('fetchWatchlist: Finished');
    }
  }, [isSignedIn]);

  const searchAnime = useCallback(async (query: string) => {
    if (!query.trim()) return;

    dispatch({ type: 'SET_LOADING', payload: { key: 'search', value: true } });
    dispatch({ type: 'SET_ERROR', payload: { key: 'search', value: null } });

    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
      const result = await response.json();

      if (result.success && result.data) {
        dispatch({ 
          type: 'SET_SEARCH_RESULTS', 
          payload: { 
            data: result.data.data || result.data, 
            total: result.data.total || result.data.length, 
            query 
          } 
        });
      } else {
        throw new Error(result.error?.message || 'Failed to search anime');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to search anime';
      dispatch({ type: 'SET_ERROR', payload: { key: 'search', value: errorMessage } });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: { key: 'search', value: false } });
    }
  }, []);

  // Optimistic watchlist functions
  const addToWatchlistOptimistic = useCallback(async (anime: Anime, status = 'plan-to-watch') => {
    if (!isSignedIn) return false;

    // Store original state for rollback
    const originalWatchlist = state.watchlist?.items || [];

    // Optimistic update
    dispatch({ type: 'ADD_TO_WATCHLIST_OPTIMISTIC', payload: { anime, status } });

    try {
      const response = await fetch('/api/watchlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ animeId: anime._id, status }),
      });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error?.message || 'Failed to add to watchlist');
      }

      // Don't refresh watchlist here to avoid infinite loops
      // The optimistic update should be sufficient
      return true;
    } catch (error) {
      // Rollback on error
      dispatch({ type: 'ROLLBACK_WATCHLIST_OPTIMISTIC', payload: originalWatchlist });
      console.error('Failed to add to watchlist:', error);
      return false;
    }
  }, [isSignedIn, state.watchlist?.items]); // Remove fetchWatchlist dependency

  const removeFromWatchlistOptimistic = useCallback(async (animeId: string) => {
    if (!isSignedIn) return false;

    // Store original state for rollback
    const originalWatchlist = state.watchlist?.items || [];

    // Optimistic update
    dispatch({ type: 'REMOVE_FROM_WATCHLIST_OPTIMISTIC', payload: animeId });

    try {
      const response = await fetch(`/api/watchlist/${animeId}`, {
        method: 'DELETE',
      });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error?.message || 'Failed to remove from watchlist');
      }

      return true;
    } catch (error) {
      // Rollback on error
      dispatch({ type: 'ROLLBACK_WATCHLIST_OPTIMISTIC', payload: originalWatchlist });
      console.error('Failed to remove from watchlist:', error);
      return false;
    }
  }, [isSignedIn, state.watchlist?.items]);

  const updateWatchlistStatusOptimistic = useCallback(async (animeId: string, status: string) => {
    if (!isSignedIn) return false;

    // Store original state for rollback
    const originalWatchlist = state.watchlist?.items || [];

    // Optimistic update
    dispatch({ type: 'UPDATE_WATCHLIST_STATUS_OPTIMISTIC', payload: { animeId, status } });

    try {
      const response = await fetch(`/api/watchlist/${animeId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error?.message || 'Failed to update watchlist status');
      }

      return true;
    } catch (error) {
      // Rollback on error
      dispatch({ type: 'ROLLBACK_WATCHLIST_OPTIMISTIC', payload: originalWatchlist });
      console.error('Failed to update watchlist status:', error);
      return false;
    }
  }, [isSignedIn, state.watchlist?.items]);

  const updateWatchlistRatingOptimistic = useCallback(async (animeId: string, rating: number) => {
    if (!isSignedIn) return false;

    // Store original state for rollback
    const originalWatchlist = state.watchlist?.items || [];

    // Optimistic update
    dispatch({ type: 'UPDATE_WATCHLIST_RATING_OPTIMISTIC', payload: { animeId, rating } });

    try {
      const response = await fetch(`/api/watchlist/${animeId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating }),
      });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error?.message || 'Failed to update rating');
      }

      return true;
    } catch (error) {
      // Rollback on error
      dispatch({ type: 'ROLLBACK_WATCHLIST_OPTIMISTIC', payload: originalWatchlist });
      console.error('Failed to update rating:', error);
      return false;
    }
  }, [isSignedIn, state.watchlist?.items]);

  // Utility functions
  const isAnimeInWatchlist = useCallback((animeId: string) => {
    if (!state.watchlist?.items) return false;
    return state.watchlist.items.some(item => item.animeId._id === animeId);
  }, [state.watchlist?.items]);

  const getWatchlistStatus = useCallback((animeId: string): 'plan-to-watch' | 'watching' | 'completed' | undefined => {
    if (!state.watchlist?.items) return undefined;
    const item = state.watchlist.items.find(item => item.animeId._id === animeId);
    return item?.status;
  }, [state.watchlist?.items]);

  const getWatchlistRating = useCallback((animeId: string) => {
    if (!state.watchlist?.items) return undefined;
    const item = state.watchlist.items.find(item => item.animeId._id === animeId);
    return item?.rating;
  }, [state.watchlist?.items]);

  // Auto-fetch data when user signs in
  useEffect(() => {
    console.log('AppContext useEffect: isSignedIn changed to', isSignedIn);
    if (isSignedIn) {
      console.log('AppContext useEffect: Calling fetchWatchlist and fetchPersonalizedRecommendations');
      fetchWatchlist();
      fetchPersonalizedRecommendations();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSignedIn]); // Only depend on isSignedIn to prevent infinite loops

  // Auto-fetch trending and currently airing data
  useEffect(() => {
    fetchTrendingAnime();
    fetchCurrentlyAiring();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Empty dependency array since these don't depend on props/state

  const contextValue: AppContextType = {
    state,
    dispatch,
    setActiveSection,
    setSearchQuery,
    clearSearch,
    fetchTrendingAnime,
    fetchPersonalizedRecommendations,
    fetchCurrentlyAiring,
    fetchWatchlist,
    searchAnime,
    addToWatchlistOptimistic,
    removeFromWatchlistOptimistic,
    updateWatchlistStatusOptimistic,
    updateWatchlistRatingOptimistic,
    isAnimeInWatchlist,
    getWatchlistStatus,
    getWatchlistRating,
  };

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
}

// Hook to use the context
export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}