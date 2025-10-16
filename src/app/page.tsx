'use client';

import { useState } from 'react';
import { useUser } from '@clerk/nextjs';
import { Sidebar, Header, MainContent } from '@/components/layout';
import { AnimeCard, LoadingSpinner, ErrorState, Button } from '@/components/ui';
import { Anime } from '@/types';

// Mock data for demonstration
const mockAnime: Anime[] = [
  {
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
  },
  {
    _id: '2',
    title: 'Demon Slayer',
    genre: ['Action', 'Supernatural', 'Historical'],
    description: 'A young boy becomes a demon slayer to avenge his family and cure his sister.',
    rating: 8.7,
    imageUrl: '/placeholder-anime-2.svg',
    episodeCount: 26,
    status: 'completed',
    popularity: 92,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: '3',
    title: 'One Piece',
    genre: ['Action', 'Adventure', 'Comedy'],
    description: 'Follow Monkey D. Luffy and his crew as they search for the ultimate treasure known as One Piece.',
    rating: 9.2,
    imageUrl: '/placeholder-anime-3.svg',
    episodeCount: 1000,
    status: 'ongoing',
    popularity: 98,
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

export default function Home() {
  const [activeSection, setActiveSection] = useState('home');
  const [searchQuery, setSearchQuery] = useState('');
  const { isSignedIn, isLoaded } = useUser();

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setActiveSection('search');
    console.log('Searching for:', query);
  };

  const handleAddToWatchlist = async (animeId: string) => {
    console.log('Adding to watchlist:', animeId);
    // This will be implemented in later tasks
  };

  const renderContent = () => {
    if (!isLoaded) {
      return (
        <div className="flex items-center justify-center min-h-[400px]">
          <LoadingSpinner size="xl" text="Loading AnimeVerse..." />
        </div>
      );
    }

    switch (activeSection) {
      case 'home':
        return (
          <div className="space-y-8">
            <div className="text-center py-12">
              <h1 className="text-6xl font-bold mb-6 bg-gradient-to-r from-white via-primary-500 to-secondary-500 bg-clip-text text-transparent">
                Discover Your Next
                <br />
                Favorite Anime
              </h1>
              <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
                Get personalized recommendations, track your watchlist, and explore the vast world of anime with our intelligent recommendation system.
              </p>
              
              {!isSignedIn && (
                <div className="bg-dark-200/30 backdrop-blur-lg border border-gray-700/50 rounded-xl p-8 mt-12 max-w-2xl mx-auto">
                  <h3 className="text-2xl font-semibold mb-4">Ready to Start Your Anime Journey?</h3>
                  <p className="text-gray-300 mb-6">
                    Sign up now to unlock personalized recommendations and start building your watchlist.
                  </p>
                  <Button variant="primary" size="lg">
                    Get Started
                  </Button>
                </div>
              )}
            </div>

            {/* Featured Anime Section */}
            <div>
              <h2 className="text-2xl font-bold mb-6 text-white">Featured Anime</h2>
              <div className="anime-grid">
                {mockAnime.map((anime) => (
                  <AnimeCard
                    key={anime._id}
                    anime={anime}
                    onAddToWatchlist={isSignedIn ? handleAddToWatchlist : undefined}
                  />
                ))}
              </div>
            </div>
          </div>
        );

      case 'recommendations':
        return (
          <div className="space-y-8">
            <h1 className="text-3xl font-bold text-white">Personalized For You</h1>
            <div className="anime-grid">
              {mockAnime.map((anime) => (
                <AnimeCard
                  key={anime._id}
                  anime={anime}
                  onAddToWatchlist={handleAddToWatchlist}
                />
              ))}
            </div>
          </div>
        );

      case 'search':
        return (
          <div className="space-y-8">
            <h1 className="text-3xl font-bold text-white">
              {searchQuery ? `Search Results for "${searchQuery}"` : 'Search Anime'}
            </h1>
            {searchQuery ? (
              <div className="anime-grid">
                {mockAnime
                  .filter(anime => 
                    anime.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    anime.genre.some(g => g.toLowerCase().includes(searchQuery.toLowerCase()))
                  )
                  .map((anime) => (
                    <AnimeCard
                      key={anime._id}
                      anime={anime}
                      onAddToWatchlist={isSignedIn ? handleAddToWatchlist : undefined}
                    />
                  ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-400 text-lg">
                  Use the search bar above to find your favorite anime!
                </p>
              </div>
            )}
          </div>
        );

      case 'watchlist':
        if (!isSignedIn) {
          return (
            <div className="flex items-center justify-center min-h-[400px]">
              <ErrorState
                title="Sign In Required"
                message="You need to be signed in to view your watchlist."
                icon="🔐"
              />
            </div>
          );
        }
        return (
          <div className="space-y-8">
            <h1 className="text-3xl font-bold text-white">My Watchlist</h1>
            <div className="text-center py-12">
              <p className="text-gray-400 text-lg">
                Your watchlist is empty. Start adding some anime!
              </p>
            </div>
          </div>
        );

      default:
        return (
          <div className="space-y-8">
            <h1 className="text-3xl font-bold text-white capitalize">
              {activeSection.replace('-', ' ')}
            </h1>
            <div className="text-center py-12">
              <p className="text-gray-400 text-lg">
                This section is coming soon!
              </p>
            </div>
          </div>
        );
    }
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
          searchQuery={searchQuery}
          showSearch={true}
        />
        
        <MainContent>
          {renderContent()}
        </MainContent>
      </div>
    </div>
  );
}
