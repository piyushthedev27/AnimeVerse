'use client';

import { useState, useEffect } from 'react';
import { SearchFilters } from '@/types';
import Button from './Button';

interface FilterPanelProps {
  filters: SearchFilters;
  onFiltersChange: (filters: SearchFilters) => void;
  onApplyFilters?: () => void;
  onClearFilters?: () => void;
  availableGenres?: string[];
  className?: string;
}

export default function FilterPanel({
  filters,
  onFiltersChange,
  onApplyFilters,
  onClearFilters,
  availableGenres = [],
  className = ''
}: FilterPanelProps) {
  const [localFilters, setLocalFilters] = useState<SearchFilters>(filters);
  const [genres, setGenres] = useState<string[]>(availableGenres);
  const [loadingGenres, setLoadingGenres] = useState(false);

  // Load genres from API if not provided
  useEffect(() => {
    if (availableGenres.length === 0) {
      loadGenres();
    }
  }, [availableGenres]);

  // Update local filters when props change
  useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  const loadGenres = async () => {
    setLoadingGenres(true);
    try {
      const response = await fetch('/api/genres');
      const data = await response.json();
      
      if (data.success && data.data?.genres) {
        setGenres(data.data.genres);
      }
    } catch (error) {
      console.error('Failed to load genres:', error);
      // Fallback to default genres
      setGenres([
        'Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Horror',
        'Mystery', 'Romance', 'Sci-Fi', 'Slice of Life', 'Sports', 'Supernatural'
      ]);
    } finally {
      setLoadingGenres(false);
    }
  };

  const handleFilterChange = (key: keyof SearchFilters, value: string | number | string[]) => {
    const newFilters = { ...localFilters, [key]: value };
    setLocalFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const handleGenreToggle = (genre: string) => {
    const newGenres = localFilters.genres.includes(genre)
      ? localFilters.genres.filter(g => g !== genre)
      : [...localFilters.genres, genre];
    
    handleFilterChange('genres', newGenres);
  };

  const handleClearFilters = () => {
    const defaultFilters: SearchFilters = {
      genres: [],
      minRating: 0,
      status: 'all',
      sortBy: 'rating'
    };
    setLocalFilters(defaultFilters);
    onFiltersChange(defaultFilters);
    onClearFilters?.();
  };

  const hasActiveFilters = localFilters.genres.length > 0 || 
                          localFilters.minRating > 0 || 
                          localFilters.status !== 'all';

  return (
    <div className={`bg-dark-200/95 backdrop-blur-xl border border-gray-700/50 rounded-xl shadow-xl p-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-white">Filters</h3>
        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <button
              onClick={handleClearFilters}
              className="text-sm text-gray-400 hover:text-white transition-colors px-3 py-1 rounded-lg hover:bg-gray-700/50"
            >
              Clear All
            </button>
          )}
          {hasActiveFilters && (
            <div className="w-2 h-2 bg-primary-500 rounded-full animate-pulse" />
          )}
        </div>
      </div>

      <div className="space-y-6">
        {/* Genres Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-3">
            Genres
            {localFilters.genres.length > 0 && (
              <span className="ml-2 text-xs text-primary-400">
                ({localFilters.genres.length} selected)
              </span>
            )}
          </label>
          
          {loadingGenres ? (
            <div className="flex items-center justify-center py-4">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-500"></div>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto">
              {genres.map((genre) => (
                <label 
                  key={genre} 
                  className="flex items-center gap-2 cursor-pointer p-2 rounded-lg hover:bg-gray-700/30 transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={localFilters.genres.includes(genre)}
                    onChange={() => handleGenreToggle(genre)}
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
              value={localFilters.minRating}
              onChange={(e) => handleFilterChange('minRating', parseFloat(e.target.value))}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
            />
            <div className="flex justify-between text-sm text-gray-400">
              <span>0</span>
              <span className="text-primary-400 font-medium">
                {localFilters.minRating.toFixed(1)}+
              </span>
              <span>10</span>
            </div>
          </div>
        </div>

        {/* Status Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-3">
            Status
          </label>
          <select
            value={localFilters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
            className="w-full bg-dark-100 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
          >
            <option value="all">All Status</option>
            <option value="ongoing">Ongoing</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        {/* Sort By */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-3">
            Sort By
          </label>
          <select
            value={localFilters.sortBy}
            onChange={(e) => handleFilterChange('sortBy', e.target.value)}
            className="w-full bg-dark-100 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
          >
            <option value="rating">Rating (High to Low)</option>
            <option value="popularity">Popularity</option>
            <option value="title">Title (A-Z)</option>
          </select>
        </div>
      </div>

      {/* Apply Button */}
      {onApplyFilters && (
        <div className="flex justify-end mt-6 pt-4 border-t border-gray-700/50">
          <Button
            onClick={onApplyFilters}
            variant="primary"
            className="px-6"
          >
            Apply Filters
          </Button>
        </div>
      )}
    </div>
  );
}