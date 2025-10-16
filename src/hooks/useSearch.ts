'use client';

import { useState, useCallback } from 'react';
import { Anime, SearchFilters, PaginatedResponse, ApiResponse } from '@/types';

interface UseSearchResult {
  results: Anime[];
  loading: boolean;
  error: string | null;
  totalResults: number;
  currentPage: number;
  totalPages: number;
  search: (query: string, filters?: SearchFilters, page?: number) => Promise<void>;
  clearResults: () => void;
  hasSearched: boolean;
}

export function useSearch(): UseSearchResult {
  const [results, setResults] = useState<Anime[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalResults, setTotalResults] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [hasSearched, setHasSearched] = useState(false);

  const search = useCallback(async (
    query: string, 
    filters: SearchFilters = {
      genres: [],
      minRating: 0,
      status: 'all',
      sortBy: 'rating'
    },
    page: number = 1
  ) => {
    if (!query.trim()) {
      setError('Search query is required');
      return;
    }

    setLoading(true);
    setError(null);
    setHasSearched(true);

    try {
      // Build query parameters
      const params = new URLSearchParams({
        q: query.trim(),
        page: page.toString(),
        limit: '20'
      });

      // Add filters to params
      if (filters.genres.length > 0) {
        params.append('genres', filters.genres.join(','));
      }

      if (filters.minRating > 0) {
        params.append('minRating', filters.minRating.toString());
      }

      if (filters.status !== 'all') {
        params.append('status', filters.status);
      }

      if (filters.sortBy) {
        params.append('sortBy', filters.sortBy);
      }

      // Make API request
      const response = await fetch(`/api/search?${params.toString()}`);
      const data: ApiResponse<PaginatedResponse<Anime>> = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || 'Search failed');
      }

      if (data.success && data.data) {
        setResults(data.data.data);
        setTotalResults(data.data.total);
        setCurrentPage(data.data.page);
        setTotalPages(data.data.totalPages);
      } else {
        throw new Error(data.error?.message || 'Invalid response format');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred while searching';
      setError(errorMessage);
      setResults([]);
      setTotalResults(0);
      setCurrentPage(1);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  }, []);

  const clearResults = useCallback(() => {
    setResults([]);
    setError(null);
    setTotalResults(0);
    setCurrentPage(1);
    setTotalPages(0);
    setHasSearched(false);
  }, []);

  return {
    results,
    loading,
    error,
    totalResults,
    currentPage,
    totalPages,
    search,
    clearResults,
    hasSearched
  };
}