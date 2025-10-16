'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import { Sidebar, Header, MainContent } from '@/components/layout';
// Removed unused imports - AnimeCard, AnimeGrid, ErrorBoundary are now used within SearchSection
import { PersonalizedSection, TrendingSection, CurrentlyAiringSection, WatchlistSection, SearchSection } from '@/components/sections';
import { useAppContext } from '@/contexts/AppContext';
import LandingPage from '@/components/LandingPage';

export default function Home() {
  const [isMobile, setIsMobile] = useState(false);
  const { isSignedIn, isLoaded } = useUser();
  
  // Use the new AppContext
  const {
    state,
    setActiveSection,
    setSearchQuery,
    clearSearch,
    searchAnime,
    addToWatchlistOptimistic,
    removeFromWatchlistOptimistic,
    isAnimeInWatchlist,
    getWatchlistStatus,
  } = useAppContext();

  const {
    activeSection,
    searchQuery,
    searchResults,
    // loading and errors are now handled within SearchSection
  } = state;

  // Handle responsive layout
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim()) {
      setActiveSection('search');
      searchAnime(query);
    } else {
      clearSearch();
      setActiveSection('home');
    }
  };

  const handleAddToWatchlist = async (animeId: string) => {
    if (!isSignedIn) {
      alert('Please sign in to add anime to your watchlist');
      return;
    }

    // Find the anime object
    const anime = searchResults?.data.find(a => a._id === animeId);
    if (anime) {
      const success = await addToWatchlistOptimistic(anime);
      if (success) {
        console.log('Successfully added to watchlist');
      }
    }
  };

  const handleRemoveFromWatchlist = async (animeId: string) => {
    const success = await removeFromWatchlistOptimistic(animeId);
    if (success) {
      console.log('Successfully removed from watchlist');
    }
  };



  const renderContent = () => {
    if (!isLoaded) {
      return (
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          minHeight: '400px',
          color: 'white',
          fontSize: '18px',
          animation: 'fadeIn 0.6s ease-out'
        }}>
          Loading AnimeVerse...
        </div>
      );
    }

    // Wrapper for smooth transitions
    const ContentWrapper = ({ children }: { children: React.ReactNode }) => (
      <div style={{
        animation: 'slideInUp 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
        opacity: 1
      }}>
        {children}
      </div>
    );

    switch (activeSection) {
      case 'home':
        return (
          <ContentWrapper>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '64px' }}>
            {/* Enhanced Hero Section */}
            <div style={{ position: 'relative', textAlign: 'center', padding: '48px 0' }}>
              <div style={{ position: 'relative', zIndex: 10 }}>
                <h1 style={{
                  fontSize: 'clamp(48px, 8vw, 96px)',
                  fontWeight: '900',
                  marginBottom: '32px',
                  lineHeight: '1.1',
                  color: 'white'
                }}>
                  Discover Your Next
                  <br />
                  <span style={{
                    background: 'linear-gradient(135deg, rgb(251, 146, 60), rgb(147, 51, 234), rgb(59, 130, 246))',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent'
                  }}>
                    Favorite Anime
                  </span>
                </h1>

                <p style={{
                  fontSize: 'clamp(18px, 2.5vw, 24px)',
                  color: 'rgb(209, 213, 219)',
                  marginBottom: '48px',
                  maxWidth: '800px',
                  margin: '0 auto 48px auto',
                  lineHeight: '1.6',
                  fontWeight: '500'
                }}>
                  Dive into the ultimate anime experience with personalized recommendations,
                  <span style={{
                    background: 'linear-gradient(135deg, rgb(251, 146, 60), rgb(147, 51, 234))',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    fontWeight: '600'
                  }}> AI-powered discovery</span>,
                  and seamless watchlist management.
                </p>

                {!isSignedIn && (
                  <div style={{
                    backgroundColor: 'rgba(17, 24, 39, 0.8)',
                    backdropFilter: 'blur(10px)',
                    borderRadius: '16px',
                    padding: '32px',
                    marginTop: '64px',
                    maxWidth: '600px',
                    margin: '64px auto 0 auto',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    position: 'relative',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'linear-gradient(135deg, rgba(147, 51, 234, 0.05), rgba(219, 39, 119, 0.05))'
                    }} />
                    <div style={{ position: 'relative', zIndex: 10 }}>
                      <h3 style={{
                        fontSize: '30px',
                        fontWeight: '700',
                        marginBottom: '16px',
                        background: 'linear-gradient(135deg, white, rgb(209, 213, 219))',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent'
                      }}>
                        Ready to Start Your Anime Journey?
                      </h3>
                      <p style={{
                        color: 'rgb(209, 213, 219)',
                        marginBottom: '32px',
                        fontSize: '18px'
                      }}>
                        Join thousands of anime fans and unlock personalized recommendations tailored just for you.
                      </p>
                      <button style={{
                        background: 'linear-gradient(135deg, rgb(147, 51, 234), rgb(219, 39, 119))',
                        color: 'white',
                        fontWeight: '600',
                        padding: '16px 32px',
                        borderRadius: '12px',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '16px',
                        transition: 'all 0.3s ease',
                        boxShadow: '0 10px 15px -3px rgba(147, 51, 234, 0.25)'
                      }}>
                        🚀 Get Started Now
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Personalized Recommendations Section */}
            <PersonalizedSection />

            {/* Trending Anime Section */}
            <TrendingSection />

            {/* Currently Airing Section */}
            <CurrentlyAiringSection />
            </div>
          </ContentWrapper>
        );

      case 'search':
        return (
          <ContentWrapper>
            <SearchSection
              searchQuery={searchQuery}
              onAddToWatchlist={handleAddToWatchlist}
              onRemoveFromWatchlist={handleRemoveFromWatchlist}
              isAnimeInWatchlist={isAnimeInWatchlist}
              getWatchlistStatus={getWatchlistStatus}
            />
          </ContentWrapper>
        );

      case 'recommendations':
        return (
          <ContentWrapper>
            <PersonalizedSection />
          </ContentWrapper>
        );

      case 'trending':
        return (
          <ContentWrapper>
            <TrendingSection />
          </ContentWrapper>
        );

      case 'currently-airing':
        return (
          <ContentWrapper>
            <CurrentlyAiringSection />
          </ContentWrapper>
        );

      case 'watchlist':
        return (
          <ContentWrapper>
            <WatchlistSection />
          </ContentWrapper>
        );

      default:
        return (
          <ContentWrapper>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
              <h1 style={{ fontSize: '30px', fontWeight: '700', color: 'white', textTransform: 'capitalize' }}>
                {activeSection.replace('-', ' ')}
              </h1>
              <div style={{ textAlign: 'center', padding: '48px 20px' }}>
                <p style={{ color: 'rgb(156, 163, 175)', fontSize: '18px' }}>
                  This section is coming soon!
                </p>
              </div>
            </div>
          </ContentWrapper>
        );
    }
  };

  // Show landing page for unauthenticated users
  if (!isLoaded) {
    return (
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        minHeight: '100vh',
        background: 'linear-gradient(135deg, rgb(17, 24, 39) 0%, rgb(55, 48, 163, 0.2) 50%, rgb(219, 39, 119, 0.2) 100%)',
        color: 'white',
        fontSize: '18px'
      }}>
        Loading AnimeVerse...
      </div>
    );
  }

  if (!isSignedIn) {
    return <LandingPage />;
  }

  return (
    <div style={{ minHeight: '100vh', position: 'relative', overflow: 'hidden' }}>
      {/* Background */}
      <div style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        background: 'linear-gradient(135deg, rgb(17, 24, 39) 0%, rgb(55, 48, 163, 0.2) 50%, rgb(219, 39, 119, 0.2) 100%)'
      }} />

      <div style={{ position: 'relative', zIndex: 10 }}>
        <Sidebar
          activeSection={activeSection}
          onSectionChange={setActiveSection}
        />

        <div 
          style={{ 
            marginLeft: isMobile ? '60px' : '180px',
            minHeight: '100vh',
            transition: 'all 0.3s ease'
          }}
        >
          <Header
            onSearch={handleSearch}
            searchQuery={searchQuery}
            showSearch={true}
          />

          <MainContent>
            <div style={{ padding: '32px clamp(16px, 4vw, 24px)', maxWidth: '1400px', margin: '0 auto' }}>
              {renderContent()}
            </div>
          </MainContent>
        </div>
      </div>
    </div>
  );
}
