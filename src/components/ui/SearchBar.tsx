'use client';

import { useState, useRef, useEffect } from 'react';
import { SearchBarProps, SearchFilters } from '@/types';
import Button from './Button';

export default function SearchBar({
  onSearch,
  placeholder = "Search anime titles, genres, or tags...",
  initialFilters = {
    genres: [],
    minRating: 0,
    status: 'all',
    sortBy: 'rating'
  }
}: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<SearchFilters>(initialFilters);
  const [showFilters, setShowFilters] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const filtersRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (filtersRef.current && !filtersRef.current.contains(event.target as Node)) {
        setShowFilters(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim(), filters);
    }
  };

  const handleFilterChange = (key: keyof SearchFilters, value: string | number | string[]) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
  };

  const clearFilters = () => {
    const defaultFilters: SearchFilters = {
      genres: [],
      minRating: 0,
      status: 'all',
      sortBy: 'rating'
    };
    setFilters(defaultFilters);
  };

  const hasActiveFilters = filters.genres.length > 0 || filters.minRating > 0 || filters.status !== 'all';

  const [availableGenres, setAvailableGenres] = useState<string[]>([
    'Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Horror',
    'Mystery', 'Romance', 'Sci-Fi', 'Slice of Life', 'Sports', 'Supernatural'
  ]);
  const [loadingGenres, setLoadingGenres] = useState(false);

  // Load genres from API
  useEffect(() => {
    const loadGenres = async () => {
      setLoadingGenres(true);
      try {
        const response = await fetch('/api/genres');
        const data = await response.json();
        
        if (data.success && data.data?.genres) {
          setAvailableGenres(data.data.genres);
        }
      } catch (error) {
        console.error('Failed to load genres:', error);
        // Keep fallback genres
      } finally {
        setLoadingGenres(false);
      }
    };

    loadGenres();
  }, []);

  return (
    <div className="relative w-full max-w-4xl mx-auto">
      {/* Main Search Bar */}
      <form onSubmit={handleSubmit} className="relative">
        <div 
          className="flex items-center rounded-xl overflow-hidden transition-all duration-200"
          style={{
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 60, 172, 0.2)',
            backdropFilter: 'blur(10px)',
            boxShadow: isSearchFocused ? '0 0 20px rgba(255, 60, 172, 0.2)' : 'none'
          }}
        >
          {/* Search Input */}
          <div className="flex-1 relative">
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
              placeholder={placeholder}
              className="w-full bg-transparent text-white placeholder-gray-400 focus:outline-none"
              style={{ padding: '12px 16px 12px 48px' }}
            />
            
            {/* Search Icon */}
            <div 
              className="absolute top-1/2 transform -translate-y-1/2 text-pink-400"
              style={{ left: '16px' }}
            >
              🔍
            </div>
          </div>

          {/* Filter Toggle Button */}
          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            className={`text-gray-400 hover:text-pink-400 transition-colors border-l ${
              hasActiveFilters ? 'text-pink-400' : ''
            }`}
            style={{
              padding: '12px 16px',
              borderLeftColor: 'rgba(255, 60, 172, 0.2)',
              background: hasActiveFilters ? 'rgba(255, 60, 172, 0.1)' : 'transparent'
            }}
          >
            <span className="flex items-center gap-2">
              ⚙️
              {hasActiveFilters && (
                <span className="w-2 h-2 bg-primary-500 rounded-full animate-pulse" />
              )}
            </span>
          </button>

          {/* Search Button */}
          <div style={{ margin: '4px' }}>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              className="rounded-lg"
              disabled={!query.trim()}
            >
              Search
            </Button>
          </div>
        </div>
      </form>

      {/* Filters Panel */}
      {showFilters && (
        <div 
          ref={filtersRef}
          className="absolute top-full left-0 right-0 mt-2 bg-dark-200/95 backdrop-blur-xl border border-gray-700/50 rounded-xl shadow-xl z-50 p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">Search Filters</h3>
            <div className="flex items-center gap-2">
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="text-sm text-gray-400 hover:text-white transition-colors"
                >
                  Clear All
                </button>
              )}
              <button
                onClick={() => setShowFilters(false)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Genres Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-3">
                Genres
              </label>
              {loadingGenres ? (
                <div className="flex items-center justify-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-500"></div>
                </div>
              ) : (
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {availableGenres.map((genre) => (
                    <label key={genre} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={filters.genres.includes(genre)}
                        onChange={(e) => {
                          const newGenres = e.target.checked
                            ? [...filters.genres, genre]
                            : filters.genres.filter(g => g !== genre);
                          handleFilterChange('genres', newGenres);
                        }}
                        className="w-4 h-4 text-primary-500 bg-dark-100 border-gray-600 rounded focus:ring-primary-500 focus:ring-2"
                      />
                      <span className="text-sm text-gray-300">{genre}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* Rating Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-3">
                Minimum Rating
              </label>
              <div className="space-y-3">
                <input
                  type="range"
                  min="0"
                  max="10"
                  step="0.5"
                  value={filters.minRating}
                  onChange={(e) => handleFilterChange('minRating', parseFloat(e.target.value))}
                  className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
                />
                <div className="flex justify-between text-sm text-gray-400">
                  <span>0</span>
                  <span className="text-primary-400 font-medium">
                    {filters.minRating.toFixed(1)}+
                  </span>
                  <span>10</span>
                </div>
              </div>
            </div>

            {/* Status and Sort */}
            <div className="space-y-4">
              {/* Status Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Status
                </label>
                <select
                  value={filters.status}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                  className="w-full bg-dark-100 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary-500"
                >
                  <option value="all">All</option>
                  <option value="ongoing">Ongoing</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              {/* Sort By */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Sort By
                </label>
                <select
                  value={filters.sortBy}
                  onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                  className="w-full bg-dark-100 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary-500"
                >
                  <option value="rating">Rating</option>
                  <option value="popularity">Popularity</option>
                  <option value="title">Title</option>
                </select>
              </div>
            </div>
          </div>

          {/* Apply Filters Button */}
          <div className="flex justify-end mt-6">
            <Button
              onClick={() => {
                if (query.trim()) {
                  onSearch(query.trim(), filters);
                }
                setShowFilters(false);
              }}
              variant="primary"
              disabled={!query.trim()}
            >
              Apply Filters
            </Button>
          </div>
        </div>
      )}

      {/* Quick Search Suggestions */}
      {isSearchFocused && !query && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-dark-200/95 backdrop-blur-xl border border-gray-700/50 rounded-xl shadow-xl z-40 p-4">
          <h4 className="text-sm font-medium text-gray-400 mb-3">Popular Searches</h4>
          <div className="flex flex-wrap gap-2">
            {['Attack on Titan', 'Demon Slayer', 'One Piece', 'Naruto', 'Death Note'].map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => {
                  setQuery(suggestion);
                  onSearch(suggestion, filters);
                }}
                className="px-3 py-1 bg-gray-700/50 hover:bg-primary-500/20 text-gray-300 hover:text-primary-400 rounded-full text-sm transition-colors"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}