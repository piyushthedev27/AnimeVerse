'use client';

import { useUser } from '@clerk/nextjs';
import { AnimeCard, AnimeGrid, ErrorBoundary } from '@/components/ui';
import { useAppContext } from '@/contexts/AppContext';

interface PersonalizedSectionProps {
  className?: string;
}


export default function PersonalizedSection({ className: _className = '' }: PersonalizedSectionProps) {
  const { isSignedIn, isLoaded } = useUser();
  const { 
    state, 
    fetchPersonalizedRecommendations, 
    addToWatchlistOptimistic, 
    removeFromWatchlistOptimistic,
    updateWatchlistRatingOptimistic,
    isAnimeInWatchlist,
    getWatchlistStatus,
    getWatchlistRating
  } = useAppContext();

  // Wrapper functions to match AnimeCard interface
  const handleAddToWatchlist = async (animeId: string) => {
    const anime = state.personalizedRecommendations.find(a => a._id === animeId);
    if (anime) {
      await addToWatchlistOptimistic(anime);
    }
  };

  const handleRemoveFromWatchlist = async (animeId: string) => {
    await removeFromWatchlistOptimistic(animeId);
  };

  const handleUpdateRating = async (animeId: string, rating: number) => {
    await updateWatchlistRatingOptimistic(animeId, rating);
  };
  
  const { personalizedRecommendations: recommendations, loading, errors } = state;
  const isLoading = loading.recommendations;
  const error = errors.recommendations;

  const containerStyles = {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '32px',
    padding: '0 clamp(16px, 4vw, 24px)',
    maxWidth: '1400px',
    margin: '0 auto'
  };

  const headerStyles = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap' as const,
    gap: '16px'
  };

  const titleStyles = {
    fontSize: '30px',
    fontWeight: '700',
    background: 'linear-gradient(135deg, rgb(196, 181, 253), rgb(219, 39, 119))',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    marginBottom: '8px'
  };

  const subtitleStyles = {
    color: 'rgb(156, 163, 175)',
    fontSize: '18px'
  };

  const badgeStyles = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: 'rgba(147, 51, 234, 0.1)',
    padding: '8px 16px',
    borderRadius: '20px',
    border: '1px solid rgba(147, 51, 234, 0.3)'
  };

  const buttonStyles = {
    padding: '8px 16px',
    backgroundColor: 'rgba(147, 51, 234, 0.2)',
    color: 'rgb(196, 181, 253)',
    border: '1px solid rgba(147, 51, 234, 0.3)',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
    transition: 'all 0.2s ease'
  };

  // Show loading state while checking authentication
  if (!isLoaded) {
    return (
      <div style={containerStyles}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px' }}>
          <div style={{ color: 'white', fontSize: '18px' }}>Loading...</div>
        </div>
      </div>
    );
  }

  // Show sign-in prompt for unauthenticated users
  if (!isSignedIn) {
    return (
      <div style={containerStyles}>
        <div style={{ textAlign: 'center' }}>
          <h2 style={titleStyles}>
            🎯 Personalized For You
          </h2>
          <p style={{ ...subtitleStyles, marginBottom: '32px' }}>
            Sign in to get personalized anime recommendations based on your preferences
          </p>
        </div>

        <div style={{
          backgroundColor: 'rgba(17, 24, 39, 0.8)',
          backdropFilter: 'blur(10px)',
          borderRadius: '16px',
          padding: '48px',
          textAlign: 'center',
          border: '1px solid rgba(147, 51, 234, 0.2)',
          maxWidth: '600px',
          margin: '0 auto'
        }}>
          <div style={{ fontSize: '64px', marginBottom: '24px' }}>🔐</div>
          <h3 style={{ fontSize: '24px', fontWeight: '700', color: 'white', marginBottom: '16px' }}>
            Unlock Your Personal Anime Journey
          </h3>
          <p style={{ color: 'rgb(209, 213, 219)', fontSize: '16px', lineHeight: '1.6', marginBottom: '32px' }}>
            Get AI-powered recommendations tailored to your taste, track your progress, 
            and discover hidden gems you&apos;ll love.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px', fontSize: '14px', color: 'rgb(156, 163, 175)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ color: 'rgb(196, 181, 253)' }}>🤖</span>
              <span>AI Recommendations</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ color: 'rgb(219, 39, 119)' }}>📊</span>
              <span>Progress Tracking</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ color: 'rgb(59, 130, 246)' }}>💎</span>
              <span>Hidden Gems</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div style={containerStyles}>
      {/* Section Header */}
      <div style={headerStyles}>
        <div>
          <h2 style={titleStyles}>
            🎯 Personalized For You
          </h2>
          <p style={subtitleStyles}>
            Curated recommendations based on your preferences and watch history
          </p>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={badgeStyles}>
            <div style={{ width: '8px', height: '8px', backgroundColor: 'rgb(196, 181, 253)', borderRadius: '50%' }} />
            <span style={{ color: 'rgb(196, 181, 253)', fontSize: '14px', fontWeight: '500' }}>AI Powered</span>
          </div>
          
          <button
            onClick={() => fetchPersonalizedRecommendations()}
            disabled={isLoading}
            style={buttonStyles}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(147, 51, 234, 0.3)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(147, 51, 234, 0.2)';
            }}
          >
            {isLoading ? '🔄' : '🔄'} Refresh
          </button>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{
            backgroundColor: 'rgba(17, 24, 39, 0.8)',
            borderRadius: '12px',
            padding: '16px',
            textAlign: 'center'
          }}>
            <div style={{ color: 'rgb(196, 181, 253)', marginBottom: '8px' }}>🤖 AI is analyzing your preferences...</div>
            <p style={{ color: 'rgb(156, 163, 175)' }}>Finding the perfect anime for you</p>
          </div>
          <AnimeGrid>
            {Array.from({ length: 10 }).map((_, index) => (
              <div key={index} style={{
                backgroundColor: 'rgba(17, 24, 39, 0.8)',
                borderRadius: '12px',
                overflow: 'hidden'
              }}>
                <div style={{
                  width: '100%',
                  height: '240px',
                  background: 'linear-gradient(135deg, rgba(147, 51, 234, 0.2), rgba(219, 39, 119, 0.2))'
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
      )}

      {/* Error State */}
      {error && !isLoading && (
        <div style={{
          backgroundColor: 'rgba(17, 24, 39, 0.8)',
          borderRadius: '16px',
          padding: '48px',
          textAlign: 'center',
          border: '1px solid rgba(239, 68, 68, 0.2)'
        }}>
          <div style={{ fontSize: '64px', marginBottom: '16px' }}>😞</div>
          <h3 style={{ fontSize: '20px', fontWeight: '600', color: 'rgb(248, 113, 113)', marginBottom: '8px' }}>
            Failed to load recommendations
          </h3>
          <p style={{ color: 'rgb(156, 163, 175)', marginBottom: '24px' }}>{error}</p>
          <button
            onClick={() => fetchPersonalizedRecommendations()}
            style={{
              ...buttonStyles,
              background: 'linear-gradient(135deg, rgb(147, 51, 234), rgb(219, 39, 119))',
              color: 'white'
            }}
          >
            Try Again
          </button>
        </div>
      )}

      {/* Recommendations Grid */}
      {!isLoading && !error && recommendations.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Stats Bar */}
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
                {recommendations.length} personalized recommendations ready
              </span>
            </div>
            <div style={{ color: 'rgb(156, 163, 175)', fontSize: '14px' }}>
              Updated based on your latest activity
            </div>
          </div>

          {/* Anime Grid */}
          <AnimeGrid>
            {recommendations.map((anime, index) => (
              <div
                key={anime._id}
                style={{ 
                  animation: `fadeIn 0.5s ease-in-out ${index * 0.1}s both`
                }}
              >
                <AnimeCard 
                  anime={anime}
                  onAddToWatchlist={handleAddToWatchlist}
                  onRemoveFromWatchlist={handleRemoveFromWatchlist}
                  onUpdateRating={handleUpdateRating}
                  isInWatchlist={isAnimeInWatchlist(anime._id)}
                  watchlistStatus={getWatchlistStatus(anime._id)}
                  userRating={getWatchlistRating(anime._id)}
                />
              </div>
            ))}
          </AnimeGrid>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !error && recommendations.length === 0 && (
        <div style={{ textAlign: 'center', padding: '80px 20px' }}>
          <div style={{
            backgroundColor: 'rgba(17, 24, 39, 0.8)',
            borderRadius: '16px',
            padding: '48px',
            maxWidth: '500px',
            margin: '0 auto'
          }}>
            <div style={{ fontSize: '64px', marginBottom: '24px' }}>🎯</div>
            <h3 style={{ fontSize: '30px', fontWeight: '700', color: 'white', marginBottom: '16px' }}>
              Building Your Profile
            </h3>
            <p style={{ color: 'rgb(156, 163, 175)', fontSize: '18px', lineHeight: '1.6', marginBottom: '32px' }}>
              We&apos;re learning about your preferences! Add some anime to your watchlist 
              or rate shows you&apos;ve watched to get personalized recommendations.
            </p>
            <button
              style={{
                ...buttonStyles,
                background: 'linear-gradient(135deg, rgb(147, 51, 234), rgb(219, 39, 119))',
                color: 'white',
                width: '100%',
                padding: '12px 24px'
              }}
            >
              🚀 Start Exploring
            </button>
            <div style={{ fontSize: '14px', color: 'rgb(107, 114, 128)', marginTop: '16px' }}>
              <p>💡 Tip: Rate at least 5 anime to get better recommendations</p>
            </div>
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
    </ErrorBoundary>
  );
}