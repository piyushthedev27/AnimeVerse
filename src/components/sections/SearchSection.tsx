'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useUser } from '@clerk/nextjs';
import { AnimeGrid, AnimeCard } from '@/components/ui';
import { Anime, SearchFilters } from '@/types';

interface SearchSectionProps {
  searchQuery: string;
  onAddToWatchlist?: (animeId: string) => void;
  onRemoveFromWatchlist?: (animeId: string) => void;
  isAnimeInWatchlist?: (animeId: string) => boolean;
  getWatchlistStatus?: (animeId: string) => string | undefined;
}

interface SearchState {
  results: Anime[];
  total: number;
  loading: boolean;
  error: string | null;
  genres: string[];
  filters: SearchFilters;
  currentPage: number;
  totalPages: number;
}

const initialFilters: SearchFilters = {
  genres: [],
  minRating: 0,
  status: 'all',
  sortBy: 'rating'
};

export default function SearchSection({
  searchQuery,
  onAddToWatchlist,
  onRemoveFromWatchlist,
  isAnimeInWatchlist,
  getWatchlistStatus
}: SearchSectionProps) {
  const { isSignedIn } = useUser();
  const [state, setState] = useState<SearchState>({
    results: [],
    total: 0,
    loading: false,
    error: null,
    genres: [],
    filters: initialFilters,
    currentPage: 1,
    totalPages: 0
  });

  // Popular genres for quick filters
  const popularGenres = useMemo(() => ['Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Romance', 'Sci-Fi', 'Thriller'], []);

  // Initialize available genres (using popular genres)
  const initializeGenres = useCallback(() => {
    setState(prev => ({ ...prev, genres: popularGenres }));
  }, [popularGenres]);

  // Search anime with filters
  const searchAnime = useCallback(async (query: string, filters: SearchFilters, page = 1) => {
    if (!query.trim()) {
      setState(prev => ({ ...prev, results: [], total: 0, error: null }));
      return;
    }

    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const params = new URLSearchParams({
        q: query,
        page: page.toString(),
        limit: '20',
        sortBy: filters.sortBy
      });

      if (filters.genres.length > 0) {
        params.append('genres', filters.genres.join(','));
      }

      if (filters.minRating > 0) {
        params.append('minRating', filters.minRating.toString());
      }

      if (filters.status !== 'all') {
        params.append('status', filters.status);
      }

      const response = await fetch(`/api/search?${params}`);
      const result = await response.json();

      if (result.success && result.data) {
        setState(prev => ({
          ...prev,
          results: result.data.data || [],
          total: result.data.total || 0,
          currentPage: result.data.page || 1,
          totalPages: result.data.totalPages || 0,
          loading: false
        }));
      } else {
        throw new Error(result.error?.message || 'Search failed');
      }
    } catch (error) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'Search failed'
      }));
    }
  }, []);

  // Handle filter changes
  const handleFilterChange = useCallback((newFilters: Partial<SearchFilters>) => {
    const updatedFilters = { ...state.filters, ...newFilters };
    setState(prev => ({ ...prev, filters: updatedFilters, currentPage: 1 }));
    
    if (searchQuery.trim()) {
      searchAnime(searchQuery, updatedFilters, 1);
    }
  }, [state.filters, searchQuery, searchAnime]);

  // Handle genre toggle
  const toggleGenre = useCallback((genre: string) => {
    const currentGenres = state.filters.genres;
    const newGenres = currentGenres.includes(genre)
      ? currentGenres.filter(g => g !== genre)
      : [...currentGenres, genre];
    
    handleFilterChange({ genres: newGenres });
  }, [state.filters.genres, handleFilterChange]);

  // Load more results (pagination)
  const loadMore = useCallback(() => {
    if (state.currentPage < state.totalPages && !state.loading) {
      searchAnime(searchQuery, state.filters, state.currentPage + 1);
    }
  }, [state.currentPage, state.totalPages, state.loading, searchQuery, state.filters, searchAnime]);

  // Initialize genres when component mounts
  useEffect(() => {
    initializeGenres();
  }, [initializeGenres]);

  // Search when query changes
  useEffect(() => {
    if (searchQuery.trim()) {
      searchAnime(searchQuery, state.filters, 1);
    } else {
      setState(prev => ({ ...prev, results: [], total: 0, error: null }));
    }
  }, [searchQuery, state.filters, searchAnime]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
        <h1 style={{
          fontSize: '36px',
          fontWeight: '700',
          background: 'linear-gradient(135deg, rgb(59, 130, 246), rgb(147, 51, 234))',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          marginBottom: '16px'
        }}>
          {searchQuery ? `🔍 Search Results` : '🔍 Discover Anime'}
        </h1>
        {searchQuery && (
          <p style={{ fontSize: '20px', color: 'rgb(209, 213, 219)' }}>
            Results for &quot;<span style={{ color: 'rgb(147, 51, 234)', fontWeight: '600' }}>{searchQuery}</span>&quot;
          </p>
        )}
      </div>

      {/* Filters and Quick Genre Selection */}
      <div className="filter-section">
        {/* Popular Genres Quick Filters */}
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ 
            fontSize: '18px', 
            fontWeight: '700', 
            color: 'white', 
            marginBottom: '16px',
            fontFamily: 'var(--font-anime-main), "M PLUS 1p", sans-serif',
            textTransform: 'uppercase',
            letterSpacing: '0.05em'
          }}>
            🎌 Popular Genres
          </h3>
          <div style={{ 
            display: 'flex', 
            flexWrap: 'wrap', 
            gap: '10px' 
          }}>
            {popularGenres.map(genre => (
              <button
                key={genre}
                onClick={() => toggleGenre(genre)}
                className="btn-otaku"
                style={{
                  padding: '10px 18px',
                  borderRadius: '25px',
                  border: state.filters.genres.includes(genre) 
                    ? '2px solid #ff6b9d' 
                    : '2px solid rgba(147, 51, 234, 0.3)',
                  background: state.filters.genres.includes(genre) 
                    ? 'linear-gradient(135deg, #ff6b9d 0%, #c44569 100%)' 
                    : 'linear-gradient(135deg, rgba(147, 51, 234, 0.2) 0%, rgba(102, 126, 234, 0.2) 100%)',
                  color: state.filters.genres.includes(genre) 
                    ? 'white' 
                    : 'rgb(196, 181, 253)',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '600',
                  fontFamily: 'var(--font-anime-main), "M PLUS 1p", sans-serif',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  textTransform: 'none',
                  letterSpacing: '0.02em',
                  boxShadow: state.filters.genres.includes(genre) 
                    ? '0 4px 15px rgba(255, 107, 157, 0.4)' 
                    : '0 2px 8px rgba(147, 51, 234, 0.2)'
                }}
                onMouseEnter={(e) => {
                  if (!state.filters.genres.includes(genre)) {
                    e.currentTarget.style.background = 'linear-gradient(135deg, rgba(147, 51, 234, 0.4) 0%, rgba(102, 126, 234, 0.4) 100%)';
                    e.currentTarget.style.borderColor = 'rgba(147, 51, 234, 0.6)';
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 6px 20px rgba(147, 51, 234, 0.3)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!state.filters.genres.includes(genre)) {
                    e.currentTarget.style.background = 'linear-gradient(135deg, rgba(147, 51, 234, 0.2) 0%, rgba(102, 126, 234, 0.2) 100%)';
                    e.currentTarget.style.borderColor = 'rgba(147, 51, 234, 0.3)';
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 2px 8px rgba(147, 51, 234, 0.2)';
                  }
                }}
              >
                {genre}
              </button>
            ))}
          </div>
        </div>

        {/* Advanced Filters */}
        <div className="filter-grid">
          {/* Sort By */}
          <div>
            <label className="filter-label">
              🎯 Sort By
            </label>
            <div className="anime-select">
              <select
                value={state.filters.sortBy}
                onChange={(e) => handleFilterChange({ sortBy: e.target.value as SearchFilters['sortBy'] })}
              >
                <option value="rating">⭐ Rating (High to Low)</option>
                <option value="popularity">🔥 Popularity</option>
                <option value="title">📝 Title (A-Z)</option>
              </select>
            </div>
          </div>

          {/* Minimum Rating */}
          <div>
            <label className="filter-label">
              ⭐ Min Rating: {state.filters.minRating.toFixed(1)}
            </label>
            <input
              type="range"
              min="0"
              max="10"
              step="0.5"
              value={state.filters.minRating}
              onChange={(e) => handleFilterChange({ minRating: parseFloat(e.target.value) })}
              className="slider"
              style={{
                width: '100%',
                height: '6px',
                background: 'linear-gradient(90deg, #374151 0%, #667eea 50%, #ff6b9d 100%)',
                borderRadius: '3px',
                outline: 'none'
              }}
            />
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              marginTop: '8px',
              fontSize: '12px',
              color: 'rgb(156, 163, 175)'
            }}>
              <span>0.0</span>
              <span style={{ color: '#ff6b9d', fontWeight: '600' }}>
                {state.filters.minRating.toFixed(1)}+
              </span>
              <span>10.0</span>
            </div>
          </div>

          {/* Status Filter */}
          <div>
            <label className="filter-label">
              📺 Status
            </label>
            <div className="anime-select">
              <select
                value={state.filters.status}
                onChange={(e) => handleFilterChange({ status: e.target.value as SearchFilters['status'] })}
              >
                <option value="all">🌟 All Status</option>
                <option value="ongoing">📡 Ongoing</option>
                <option value="completed">✅ Completed</option>
              </select>
            </div>
          </div>
        </div>

        {/* Clear Filters */}
        {(state.filters.genres.length > 0 || state.filters.minRating > 0 || state.filters.status !== 'all') && (
          <div style={{ marginTop: '20px', textAlign: 'right' }}>
            <button
              onClick={() => handleFilterChange(initialFilters)}
              style={{
                padding: '10px 20px',
                background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.2) 0%, rgba(220, 38, 127, 0.2) 100%)',
                color: 'rgb(248, 113, 113)',
                border: '2px solid rgba(239, 68, 68, 0.4)',
                borderRadius: '12px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '600',
                fontFamily: 'var(--font-anime-main), "M PLUS 1p", sans-serif',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                transition: 'all 0.3s ease',
                boxShadow: '0 4px 12px rgba(239, 68, 68, 0.2)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'linear-gradient(135deg, rgba(239, 68, 68, 0.4) 0%, rgba(220, 38, 127, 0.4) 100%)';
                e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.6)';
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 8px 20px rgba(239, 68, 68, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'linear-gradient(135deg, rgba(239, 68, 68, 0.2) 0%, rgba(220, 38, 127, 0.2) 100%)';
                e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.4)';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(239, 68, 68, 0.2)';
              }}
            >
              🗑️ Clear Filters
            </button>
          </div>
        )}
      </div>

      {/* Results */}
      {state.loading && state.results.length === 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{
            backgroundColor: 'rgba(17, 24, 39, 0.8)',
            borderRadius: '12px',
            padding: '16px',
            textAlign: 'center'
          }}>
            <div style={{ color: 'rgb(147, 51, 234)', marginBottom: '8px' }}>🔍 Searching...</div>
            <p style={{ color: 'rgb(156, 163, 175)' }}>Finding the best anime for you</p>
          </div>
          <AnimeGrid>
            {Array.from({ length: 12 }).map((_, index) => (
              <div key={index} style={{
                backgroundColor: 'rgba(17, 24, 39, 0.8)',
                borderRadius: '12px',
                overflow: 'hidden'
              }}>
                <div style={{
                  width: '100%',
                  height: '240px',
                  background: 'linear-gradient(135deg, rgba(147, 51, 234, 0.2), rgba(59, 130, 246, 0.2))'
                }} />
                <div style={{ padding: '12px' }}>
                  <div style={{
                    height: '16px',
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    borderRadius: '4px',
                    marginBottom: '8px'
                  }} />
                  <div style={{
                    height: '12px',
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    borderRadius: '4px',
                    width: '75%'
                  }} />
                </div>
              </div>
            ))}
          </AnimeGrid>
        </div>
      ) : state.error ? (
        <div style={{
          backgroundColor: 'rgba(17, 24, 39, 0.8)',
          borderRadius: '16px',
          padding: '48px',
          textAlign: 'center',
          border: '1px solid rgba(239, 68, 68, 0.2)'
        }}>
          <div style={{ fontSize: '64px', marginBottom: '16px' }}>😞</div>
          <h3 style={{ fontSize: '20px', fontWeight: '600', color: 'rgb(248, 113, 113)', marginBottom: '8px' }}>
            Search failed
          </h3>
          <p style={{ color: 'rgb(156, 163, 175)' }}>{state.error}</p>
        </div>
      ) : state.results.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Results Summary */}
          <div style={{
            backgroundColor: 'rgba(17, 24, 39, 0.8)',
            borderRadius: '12px',
            padding: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '12px', height: '12px', backgroundColor: 'rgb(34, 197, 94)', borderRadius: '50%' }} />
              <span style={{ color: 'rgb(34, 197, 94)', fontWeight: '500' }}>
                Found {state.total} results
              </span>
            </div>
            <div style={{ color: 'rgb(156, 163, 175)', fontSize: '14px' }}>
              Showing {state.results.length} of {state.total}
            </div>
          </div>

          {/* Anime Grid */}
          <AnimeGrid>
            {state.results.map((anime, index) => (
              <div
                key={anime._id}
                style={{ 
                  animation: `fadeIn 0.5s ease-in-out ${index * 0.05}s both`
                }}
              >
                <AnimeCard
                  anime={anime}
                  onAddToWatchlist={isSignedIn ? onAddToWatchlist : undefined}
                  onRemoveFromWatchlist={isSignedIn ? onRemoveFromWatchlist : undefined}
                  isInWatchlist={isAnimeInWatchlist?.(anime._id)}
                  watchlistStatus={getWatchlistStatus?.(anime._id) as 'plan-to-watch' | 'watching' | 'completed' | undefined}
                />
              </div>
            ))}
          </AnimeGrid>

          {/* Load More Button */}
          {state.currentPage < state.totalPages && (
            <div style={{ textAlign: 'center', marginTop: '32px' }}>
              <button
                onClick={loadMore}
                disabled={state.loading}
                style={{
                  padding: '12px 24px',
                  backgroundColor: state.loading ? 'rgba(147, 51, 234, 0.3)' : 'rgba(147, 51, 234, 0.2)',
                  color: state.loading ? 'rgb(156, 163, 175)' : 'rgb(196, 181, 253)',
                  border: '1px solid rgba(147, 51, 234, 0.3)',
                  borderRadius: '12px',
                  cursor: state.loading ? 'not-allowed' : 'pointer',
                  fontSize: '16px',
                  fontWeight: '600',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  if (!state.loading) {
                    e.currentTarget.style.backgroundColor = 'rgba(147, 51, 234, 0.3)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!state.loading) {
                    e.currentTarget.style.backgroundColor = 'rgba(147, 51, 234, 0.2)';
                  }
                }}
              >
                {state.loading ? 'Loading...' : `Load More (${state.totalPages - state.currentPage} pages remaining)`}
              </button>
            </div>
          )}
        </div>
      ) : searchQuery ? (
        // No results found
        <div style={{
          backgroundColor: 'rgba(17, 24, 39, 0.8)',
          backdropFilter: 'blur(10px)',
          borderRadius: '16px',
          padding: '48px',
          textAlign: 'center',
          border: '1px solid rgba(255, 255, 255, 0.1)'
        }}>
          <div style={{ fontSize: '64px', marginBottom: '24px' }}>🔍</div>
          <h3 style={{ fontSize: '24px', fontWeight: '700', color: 'white', marginBottom: '16px' }}>
            No Results Found
          </h3>
          <p style={{ color: 'rgb(156, 163, 175)', fontSize: '18px', lineHeight: '1.6', marginBottom: '24px' }}>
            We couldn&apos;t find any anime matching &quot;<span style={{ color: 'rgb(147, 51, 234)', fontWeight: '600' }}>{searchQuery}</span>&quot;
          </p>
          <div style={{ 
            backgroundColor: 'rgba(255, 255, 255, 0.05)', 
            borderRadius: '12px', 
            padding: '20px',
            marginTop: '24px'
          }}>
            <h4 style={{ color: 'rgb(209, 213, 219)', marginBottom: '12px', fontSize: '16px', fontWeight: '600' }}>
              Try these suggestions:
            </h4>
            <ul style={{ 
              color: 'rgb(156, 163, 175)', 
              textAlign: 'left', 
              lineHeight: '1.8',
              listStyle: 'none',
              padding: 0
            }}>
              <li>• Check your spelling</li>
              <li>• Try different keywords</li>
              <li>• Use broader search terms</li>
              <li>• Clear your filters and try again</li>
              <li>• Browse popular genres above</li>
            </ul>
          </div>
        </div>
      ) : (
        // Initial state - no search query
        <div style={{ textAlign: 'center', padding: '80px 20px' }}>
          <div style={{
            backgroundColor: 'rgba(17, 24, 39, 0.8)',
            backdropFilter: 'blur(10px)',
            borderRadius: '16px',
            padding: '48px',
            maxWidth: '400px',
            margin: '0 auto',
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            <div style={{ fontSize: '64px', marginBottom: '24px' }}>🔍</div>
            <h3 style={{ fontSize: '24px', fontWeight: '700', color: 'white', marginBottom: '16px' }}>
              Start Your Search
            </h3>
            <p style={{ color: 'rgb(156, 163, 175)', fontSize: '18px', lineHeight: '1.6' }}>
              Use the search bar above to discover amazing anime titles, or try the popular genres!
            </p>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}