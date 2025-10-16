'use client';

import { useState } from 'react';
import { 
  AnimeCard, 
  Button, 
  LoadingSpinner, 
  ErrorState, 
  SearchBar,
  AnimeGridSkeleton 
} from '@/components/ui';
import { Sidebar, Header, MainContent } from '@/components/layout';
import { Anime, SearchFilters } from '@/types';

// Mock anime data for testing
const mockAnime: Anime = {
  _id: '1',
  title: 'Attack on Titan',
  genre: ['Action', 'Drama', 'Fantasy'],
  description: 'Humanity fights for survival against giant humanoid Titans that have brought civilization to the brink of extinction.',
  rating: 9.0,
  imageUrl: '/placeholder-anime-1.svg',
  episodeCount: 25,
  status: 'completed',
  popularity: 95,
  createdAt: new Date(),
  updatedAt: new Date()
};

export default function TestComponents() {
  const [activeSection, setActiveSection] = useState('test');
  const [showLoading, setShowLoading] = useState(false);
  const [showError, setShowError] = useState(false);
  const [showSkeleton, setShowSkeleton] = useState(false);

  const handleSearch = (query: string) => {
    console.log('Search:', query);
  };

  const handleAddToWatchlist = (animeId: string) => {
    console.log('Add to watchlist:', animeId);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-300 via-dark-200 to-dark-100">
      <Sidebar 
        activeSection={activeSection} 
        onSectionChange={setActiveSection}
      />
      
      <div className="ml-0 md:ml-64 transition-all duration-300">
        <Header 
          onSearch={handleSearch}
          showSearch={true}
        />
        
        <MainContent>
          <div className="space-y-12">
            <div>
              <h1 className="text-3xl font-bold text-white mb-8">UI Components Test</h1>
              
              {/* Buttons Section */}
              <section className="mb-12">
                <h2 className="text-2xl font-semibold text-white mb-4">Buttons</h2>
                <div className="flex flex-wrap gap-4">
                  <Button variant="primary">Primary Button</Button>
                  <Button variant="secondary">Secondary Button</Button>
                  <Button variant="accent">Accent Button</Button>
                  <Button variant="outline">Outline Button</Button>
                  <Button variant="ghost">Ghost Button</Button>
                  <Button variant="danger">Danger Button</Button>
                  <Button variant="primary" isLoading>Loading Button</Button>
                </div>
              </section>

              {/* Search Bar Section */}
              <section className="mb-12">
                <h2 className="text-2xl font-semibold text-white mb-4">Search Bar</h2>
                <SearchBar onSearch={handleSearch} />
              </section>

              {/* Loading States Section */}
              <section className="mb-12">
                <h2 className="text-2xl font-semibold text-white mb-4">Loading States</h2>
                <div className="flex flex-wrap gap-8 items-center">
                  <LoadingSpinner size="sm" />
                  <LoadingSpinner size="md" />
                  <LoadingSpinner size="lg" />
                  <LoadingSpinner size="xl" text="Loading anime..." />
                </div>
                
                <div className="mt-8">
                  <div className="flex gap-4 mb-4">
                    <Button 
                      variant="outline" 
                      onClick={() => setShowSkeleton(!showSkeleton)}
                    >
                      Toggle Skeleton
                    </Button>
                  </div>
                  {showSkeleton && <AnimeGridSkeleton count={3} />}
                </div>
              </section>

              {/* Error States Section */}
              <section className="mb-12">
                <h2 className="text-2xl font-semibold text-white mb-4">Error States</h2>
                <div className="flex gap-4 mb-4">
                  <Button 
                    variant="outline" 
                    onClick={() => setShowError(!showError)}
                  >
                    Toggle Error
                  </Button>
                </div>
                {showError && (
                  <ErrorState
                    title="Test Error"
                    message="This is a test error message to demonstrate the error state component."
                    onRetry={() => setShowError(false)}
                  />
                )}
              </section>

              {/* Anime Card Section */}
              <section className="mb-12">
                <h2 className="text-2xl font-semibold text-white mb-4">Anime Card</h2>
                <div className="max-w-sm">
                  <AnimeCard
                    anime={mockAnime}
                    onAddToWatchlist={handleAddToWatchlist}
                    isInWatchlist={false}
                  />
                </div>
              </section>

              {/* Layout Test */}
              <section className="mb-12">
                <h2 className="text-2xl font-semibold text-white mb-4">Layout Components</h2>
                <p className="text-gray-300">
                  The sidebar, header, and main content components are currently being used to render this page.
                  Try resizing the window to test responsive behavior, or click the sidebar toggle button.
                </p>
              </section>
            </div>
          </div>
        </MainContent>
      </div>
    </div>
  );
}