// Client-side API functions for fetching data from the backend
import { Anime, ApiResponse, PaginatedResponse, AnimeQueryParams } from '@/types';

const API_BASE_URL = '/api';

// Generic API request function
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const defaultOptions: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
    },
  };

  const response = await fetch(url, { ...defaultOptions, ...options });
  
  if (!response.ok) {
    throw new Error(`API request failed: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

// Anime API functions
export const animeApi = {
  /**
   * Get all anime with optional filtering and pagination
   */
  async getAll(params: AnimeQueryParams = {}): Promise<PaginatedResponse<Anime>> {
    const searchParams = new URLSearchParams();
    
    if (params.page) searchParams.append('page', params.page.toString());
    if (params.limit) searchParams.append('limit', params.limit.toString());
    if (params.genre) searchParams.append('genre', params.genre);
    if (params.status) searchParams.append('status', params.status);
    if (params.minRating) searchParams.append('minRating', params.minRating.toString());
    if (params.sortBy) searchParams.append('sortBy', params.sortBy);
    if (params.sortOrder) searchParams.append('sortOrder', params.sortOrder);

    const endpoint = `/anime${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;
    const response = await apiRequest<PaginatedResponse<Anime>>(endpoint);
    
    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Failed to fetch anime');
    }

    return response.data;
  },

  /**
   * Get anime by ID
   */
  async getById(id: string): Promise<Anime> {
    const response = await apiRequest<Anime>(`/anime/${id}`);
    
    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Failed to fetch anime');
    }

    return response.data;
  },

  /**
   * Search anime by title or description
   */
  async search(query: string, params: Omit<AnimeQueryParams, 'sortBy' | 'sortOrder'> = {}): Promise<PaginatedResponse<Anime>> {
    const searchParams = new URLSearchParams();
    searchParams.append('q', query);
    
    if (params.page) searchParams.append('page', params.page.toString());
    if (params.limit) searchParams.append('limit', params.limit.toString());
    if (params.genre) searchParams.append('genre', params.genre);
    if (params.minRating) searchParams.append('minRating', params.minRating.toString());

    const response = await apiRequest<PaginatedResponse<Anime>>(`/anime/search?${searchParams.toString()}`);
    
    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Failed to search anime');
    }

    return response.data;
  }
};

// Watchlist API functions
export const watchlistApi = {
  /**
   * Get user's watchlist
   */
  async getWatchlist(status?: 'plan-to-watch' | 'watching' | 'completed') {
    const searchParams = new URLSearchParams();
    if (status) searchParams.append('status', status);

    const endpoint = `/watchlist${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;
    const response = await apiRequest(endpoint);
    
    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to fetch watchlist');
    }

    return response.data;
  },

  /**
   * Add anime to watchlist
   */
  async addToWatchlist(animeId: string, status: 'plan-to-watch' | 'watching' | 'completed' = 'plan-to-watch') {
    const response = await apiRequest('/watchlist', {
      method: 'POST',
      body: JSON.stringify({ animeId, status }),
    });
    
    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to add to watchlist');
    }

    return response.data;
  },

  /**
   * Update watchlist item
   */
  async updateWatchlistItem(animeId: string, status: 'plan-to-watch' | 'watching' | 'completed', rating?: number) {
    const response = await apiRequest(`/watchlist/${animeId}`, {
      method: 'PUT',
      body: JSON.stringify({ status, rating }),
    });
    
    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to update watchlist item');
    }

    return response.data;
  },

  /**
   * Remove anime from watchlist
   */
  async removeFromWatchlist(animeId: string) {
    const response = await apiRequest(`/watchlist/${animeId}`, {
      method: 'DELETE',
    });
    
    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to remove from watchlist');
    }

    return response.data;
  }
};

// Error handling utility
export class ApiError extends Error {
  constructor(
    message: string,
    public status?: number,
    public code?: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// Helper function to handle API errors
export function handleApiError(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }
  
  if (error instanceof Error) {
    return error.message;
  }
  
  return 'An unexpected error occurred';
}