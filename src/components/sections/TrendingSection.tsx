'use client';

import React from 'react';
import { AnimeCard, AnimeGrid, ErrorBoundary } from '@/components/ui';
import { useAppContext } from '@/contexts/AppContext';

interface TrendingSectionProps {
  className?: string;
}

export default function TrendingSection({ className: _className = '' }: TrendingSectionProps) {
  const {
    state,
    fetchTrendingAnime,
    addToWatchlistOptimistic,
    removeFromWatchlistOptimistic,
    updateWatchlistRatingOptimistic,
    isAnimeInWatchlist,
    getWatchlistStatus,
    getWatchlistRating
  } = useAppContext();

  // Wrapper functions to match AnimeCard interface
  const handleAddToWatchlist = async (animeId: string) => {
    const anime = state.trendingAnime.find(a => a._id === animeId);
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

  const { trendingAnime, loading, errors } = state;
  const isLoading = loading.trending;
  const error = errors.trending;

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
    background: 'linear-gradient(135deg, rgb(251, 146, 60), rgb(239, 68, 68))',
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
    backgroundColor: 'rgba(249, 115, 22, 0.1)',
    padding: '8px 16px',
    borderRadius: '20px',
    border: '1px solid rgba(249, 115, 22, 0.3)'
  };

  const buttonStyles = {
    padding: '8px 16px',
    backgroundColor: 'rgba(249, 115, 22, 0.2)',
    color: 'rgb(251, 146, 60)',
    border: '1px solid rgba(249, 115, 22, 0.3)',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
    transition: 'all 0.2s ease'
  };

  return (
    <ErrorBoundary>
      <div style={containerStyles}>
        {/* Section Header */}
        <div style={headerStyles}>
          <div>
            <h2 style={titleStyles}>
              🔥 Trending Now
            </h2>
            <p style={subtitleStyles}>
              Most popular anime that everyone&apos;s talking about
            </p>
          </div>

          <div style={badgeStyles}>
            <div style={{ width: '8px', height: '8px', backgroundColor: 'rgb(251, 146, 60)', borderRadius: '50%' }} />
            <span style={{ color: 'rgb(251, 146, 60)', fontSize: '14px', fontWeight: '500' }}>Hot Right Now</span>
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
              <div style={{ color: 'rgb(251, 146, 60)', marginBottom: '8px' }}>🔥 Loading trending anime...</div>
              <p style={{ color: 'rgb(156, 163, 175)' }}>Finding what&apos;s hot right now</p>
            </div>
            <AnimeGrid>
              {Array.from({ length: 8 }).map((_, index) => (
                <div key={index} style={{
                  backgroundColor: 'rgba(17, 24, 39, 0.8)',
                  borderRadius: '12px',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    width: '100%',
                    height: '240px',
                    background: 'linear-gradient(135deg, rgba(249, 115, 22, 0.2), rgba(239, 68, 68, 0.2))'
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
              Failed to load trending anime
            </h3>
            <p style={{ color: 'rgb(156, 163, 175)', marginBottom: '24px' }}>{error}</p>
            <button
              onClick={() => fetchTrendingAnime()}
              style={{
                ...buttonStyles,
                background: 'linear-gradient(135deg, rgb(249, 115, 22), rgb(239, 68, 68))',
                color: 'white'
              }}
            >
              Try Again
            </button>
          </div>
        )}

        {/* Trending Content */}
        {!isLoading && !error && trendingAnime.length > 0 && (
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
                <div style={{ width: '12px', height: '12px', backgroundColor: 'rgb(251, 146, 60)', borderRadius: '50%' }} />
                <span style={{ color: 'rgb(251, 146, 60)', fontWeight: '500' }}>
                  {trendingAnime.length} trending anime
                </span>
              </div>
              <div style={{ color: 'rgb(156, 163, 175)', fontSize: '14px' }}>
                Updated hourly based on popularity
              </div>
            </div>

            {/* Anime Grid */}
            <AnimeGrid>
              {trendingAnime.map((anime, index) => (
                <div
                  key={anime._id}
                  style={{
                    animation: `fadeIn 0.5s ease-in-out ${index * 0.1}s both`,
                    position: 'relative'
                  }}
                >
                  {/* Trending Rank Badge */}
                  <div style={{
                    position: 'absolute',
                    top: '8px',
                    left: '8px',
                    zIndex: 10,
                    background: 'linear-gradient(135deg, rgb(249, 115, 22), rgb(239, 68, 68))',
                    color: 'white',
                    padding: '4px 8px',
                    borderRadius: '12px',
                    fontSize: '12px',
                    fontWeight: '700',
                    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                    border: '1px solid rgba(255, 255, 255, 0.2)'
                  }}>
                    #{index + 1}
                  </div>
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

            {/* Stats Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginTop: '24px' }}>
              <div style={{
                backgroundColor: 'rgba(17, 24, 39, 0.8)',
                borderRadius: '16px',
                padding: '24px',
                textAlign: 'center',
                border: '1px solid rgba(249, 115, 22, 0.2)'
              }}>
                <div style={{ fontSize: '24px', fontWeight: '700', color: 'rgb(251, 146, 60)', marginBottom: '8px' }}>
                  {trendingAnime.length}
                </div>
                <div style={{ color: 'rgb(209, 213, 219)', fontWeight: '500' }}>🔥 Trending Titles</div>
                <div style={{ fontSize: '12px', color: 'rgb(107, 114, 128)', marginTop: '4px' }}>Updated hourly</div>
              </div>

              <div style={{
                backgroundColor: 'rgba(17, 24, 39, 0.8)',
                borderRadius: '16px',
                padding: '24px',
                textAlign: 'center',
                border: '1px solid rgba(239, 68, 68, 0.2)'
              }}>
                <div style={{ fontSize: '24px', fontWeight: '700', color: 'rgb(248, 113, 113)', marginBottom: '8px' }}>
                  {trendingAnime.filter(anime => anime.status === 'ongoing').length}
                </div>
                <div style={{ color: 'rgb(209, 213, 219)', fontWeight: '500' }}>📺 Currently Airing</div>
                <div style={{ fontSize: '12px', color: 'rgb(107, 114, 128)', marginTop: '4px' }}>Active series</div>
              </div>

              <div style={{
                backgroundColor: 'rgba(17, 24, 39, 0.8)',
                borderRadius: '16px',
                padding: '24px',
                textAlign: 'center',
                border: '1px solid rgba(245, 158, 11, 0.2)'
              }}>
                <div style={{ fontSize: '24px', fontWeight: '700', color: 'rgb(245, 158, 11)', marginBottom: '8px' }}>
                  {(trendingAnime.reduce((sum, anime) => sum + anime.rating, 0) / trendingAnime.length).toFixed(1)}
                </div>
                <div style={{ color: 'rgb(209, 213, 219)', fontWeight: '500' }}>⭐ Average Rating</div>
                <div style={{ fontSize: '12px', color: 'rgb(107, 114, 128)', marginTop: '4px' }}>Community score</div>
              </div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && trendingAnime.length === 0 && (
          <div style={{ textAlign: 'center', padding: '80px 20px' }}>
            <div style={{
              backgroundColor: 'rgba(17, 24, 39, 0.8)',
              borderRadius: '16px',
              padding: '48px',
              maxWidth: '500px',
              margin: '0 auto'
            }}>
              <div style={{ fontSize: '64px', marginBottom: '24px' }}>🔥</div>
              <h3 style={{ fontSize: '30px', fontWeight: '700', color: 'white', marginBottom: '16px' }}>
                No Trending Data
              </h3>
              <p style={{ color: 'rgb(156, 163, 175)', fontSize: '18px', lineHeight: '1.6', marginBottom: '32px' }}>
                We&apos;re currently updating our trending data. Check back soon to see what&apos;s hot!
              </p>
              <button
                onClick={() => window.location.reload()}
                style={{
                  ...buttonStyles,
                  background: 'linear-gradient(135deg, rgb(249, 115, 22), rgb(239, 68, 68))',
                  color: 'white',
                  padding: '12px 24px'
                }}
              >
                🔄 Refresh
              </button>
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