'use client';

import { useState } from 'react';
import SearchSection from '@/components/sections/SearchSection';
import FilterPanel from '@/components/ui/FilterPanel';
import { SearchFilters } from '@/types';

/**
 * Example component demonstrating how to use the search functionality
 * This shows both integrated search (SearchSection) and standalone filter panel
 */
export default function SearchExample() {
  const [standaloneFilters, setStandaloneFilters] = useState<SearchFilters>({
    genres: [],
    minRating: 0,
    status: 'all',
    sortBy: 'rating'
  });

  const handleStandaloneFiltersChange = (filters: SearchFilters) => {
    setStandaloneFilters(filters);
    console.log('Standalone filters changed:', filters);
  };

  const handleApplyStandaloneFilters = () => {
    console.log('Applying standalone filters:', standaloneFilters);
    // Here you would typically trigger a search with these filters
  };

  return (
    <div className="space-y-8">
      {/* Main Search Section - Complete search functionality */}
      <div>
        <h2 className="text-2xl font-bold text-white mb-4">Complete Search Experience</h2>
        <p className="text-gray-400 mb-6">
          This demonstrates the full search functionality with integrated SearchBar and results display.
        </p>
        <SearchSection 
          searchQuery=""
          onAddToWatchlist={(_animeId) => console.log('Add to watchlist:', _animeId)}
          onRemoveFromWatchlist={(_animeId) => console.log('Remove from watchlist:', _animeId)}
          isAnimeInWatchlist={(_animeId) => false}
          getWatchlistStatus={(_animeId) => undefined}
        />
      </div>

      {/* Standalone Filter Panel Example */}
      <div>
        <h2 className="text-2xl font-bold text-white mb-4">Standalone Filter Panel</h2>
        <p className="text-gray-400 mb-6">
          This shows how to use the FilterPanel component independently.
        </p>
        
        <div className="max-w-md">
          <FilterPanel
            filters={standaloneFilters}
            onFiltersChange={handleStandaloneFiltersChange}
            onApplyFilters={handleApplyStandaloneFilters}
            onClearFilters={() => {
              const defaultFilters: SearchFilters = {
                genres: [],
                minRating: 0,
                status: 'all',
                sortBy: 'rating'
              };
              setStandaloneFilters(defaultFilters);
            }}
          />
        </div>

        {/* Display current filter state */}
        <div className="mt-6 p-4 bg-dark-100/50 rounded-lg">
          <h3 className="text-lg font-semibold text-white mb-2">Current Filter State:</h3>
          <pre className="text-sm text-gray-300 overflow-x-auto">
            {JSON.stringify(standaloneFilters, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  );
}