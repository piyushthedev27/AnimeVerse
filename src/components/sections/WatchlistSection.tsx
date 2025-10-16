'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import { AnimeCard, AnimeGrid } from '@/components/ui';
import { useAppContext } from '@/contexts/AppContext';
import { WatchlistItemWithAnime } from '@/types';

interface WatchlistSectionProps {
  className?: string;
}

type WatchlistStatus = 'all' | 'plan-to-watch' | 'watching' | 'completed';

const STATUS_LABELS = {
  'all': 'All Anime',
  'plan-to-watch': 'Plan to Watch',
  'watching': 'Currently Watching',
  'completed': 'Completed'
};

const STATUS_EMOJIS = {
  'all': '📚',
  'plan-to-watch': '📋',
  'watching': '📺',
  'completed': '✅'
};

export default function WatchlistSection({ className: _className = '' }: WatchlistSectionProps) {
  const { isSignedIn, isLoaded } = useUser();
  const { 
    state, 
    fetchWatchlist, 
    removeFromWatchlistOptimistic, 
    updateWatchlistRatingOptimistic,
    getWatchlistRating: _getWatchlistRating 
  } = useAppContext();
  const [selectedStatus, setSelectedStatus] = useState<WatchlistStatus>('all');

  const watchlist = state.watchlist;
  const loading = state.loading.watchlist;
  const error = state.errors.watchlist;

  useEffect(() => {
    if (isSignedIn) {
      fetchWatchlist();
    }
  }, [isSignedIn, fetchWatchlist]);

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

  const statusTabStyles = (isSelected: boolean) => ({
    padding: '8px 16px',
    borderRadius: '20px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
    transition: 'all 0.2s ease',
    backgroundColor: isSelected ? 'rgba(147, 51, 234, 0.2)' : 'rgba(17, 24, 39, 0.8)',
    color: isSelected ? 'rgb(196, 181, 253)' : 'rgb(156, 163, 175)',
    border: isSelected ? '1px solid rgba(147, 51, 234, 0.3)' : '1px solid rgba(255, 255, 255, 0.1)'
  });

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
            📚 My Watchlist
          </h2>
          <p style={{ ...subtitleStyles, marginBottom: '32px' }}>
            Sign in to create and manage your personal anime watchlist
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
          <div style={{ fontSize: '64px', marginBottom: '24px' }}>📚</div>
          <h3 style={{ fontSize: '24px', fontWeight: '700', color: 'white', marginBottom: '16px' }}>
            Create Your Watchlist
          </h3>
          <p style={{ color: 'rgb(209, 213, 219)', fontSize: '16px', lineHeight: '1.6', marginBottom: '32px' }}>
            Keep track of anime you want to watch, are currently watching, and have completed.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px', fontSize: '14px', color: 'rgb(156, 163, 175)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ color: 'rgb(59, 130, 246)' }}>📋</span>
              <span>Plan to Watch</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ color: 'rgb(34, 197, 94)' }}>📺</span>
              <span>Currently Watching</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ color: 'rgb(245, 158, 11)' }}>✅</span>
              <span>Completed</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const getFilteredItems = () => {
    if (!watchlist?.items) return [];
    if (selectedStatus === 'all') return watchlist.items;
    return watchlist.items.filter((item: WatchlistItemWithAnime) => item.status === selectedStatus);
  };

  const filteredItems = getFilteredItems();

  return (
    <div style={containerStyles}>
      {/* Section Header */}
      <div style={headerStyles}>
        <div>
          <h2 style={titleStyles}>
            📚 My Watchlist
          </h2>
          <p style={subtitleStyles}>
            Track your anime watching progress
          </p>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center' }}>
        {(Object.keys(STATUS_LABELS) as WatchlistStatus[]).map((status) => {
          const count = status === 'all' 
            ? watchlist?.items?.length || 0
            : watchlist?.items?.filter((item: WatchlistItemWithAnime) => item.status === status).length || 0;
          
          return (
            <button
              key={status}
              onClick={() => setSelectedStatus(status)}
              style={statusTabStyles(selectedStatus === status)}
              onMouseEnter={(e) => {
                if (selectedStatus !== status) {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
                  e.currentTarget.style.color = 'white';
                }
              }}
              onMouseLeave={(e) => {
                if (selectedStatus !== status) {
                  e.currentTarget.style.backgroundColor = 'rgba(17, 24, 39, 0.8)';
                  e.currentTarget.style.color = 'rgb(156, 163, 175)';
                }
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>{STATUS_EMOJIS[status]}</span>
                <span>{STATUS_LABELS[status]}</span>
                {count > 0 && (
                  <span style={{
                    fontSize: '12px',
                    padding: '2px 6px',
                    borderRadius: '12px',
                    backgroundColor: selectedStatus === status ? 'rgba(255, 255, 255, 0.2)' : 'rgba(147, 51, 234, 0.2)',
                    color: selectedStatus === status ? 'white' : 'rgb(147, 51, 234)'
                  }}>
                    {count}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Loading State */}
      {loading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{
            backgroundColor: 'rgba(17, 24, 39, 0.8)',
            borderRadius: '12px',
            padding: '16px',
            textAlign: 'center'
          }}>
            <div style={{ color: 'rgb(196, 181, 253)', marginBottom: '8px' }}>📚 Loading your watchlist...</div>
            <p style={{ color: 'rgb(156, 163, 175)' }}>Getting your anime collection</p>
          </div>
          <AnimeGrid>
            {Array.from({ length: 6 }).map((_, index) => (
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
      {error && !loading && (
        <div style={{
          backgroundColor: 'rgba(17, 24, 39, 0.8)',
          borderRadius: '16px',
          padding: '48px',
          textAlign: 'center',
          border: '1px solid rgba(239, 68, 68, 0.2)'
        }}>
          <div style={{ fontSize: '64px', marginBottom: '16px' }}>😞</div>
          <h3 style={{ fontSize: '20px', fontWeight: '600', color: 'rgb(248, 113, 113)', marginBottom: '8px' }}>
            Failed to load watchlist
          </h3>
          <p style={{ color: 'rgb(156, 163, 175)', marginBottom: '24px' }}>{error}</p>
          <button
            onClick={() => fetchWatchlist()}
            style={{
              padding: '12px 24px',
              background: 'linear-gradient(135deg, rgb(147, 51, 234), rgb(219, 39, 119))',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600'
            }}
          >
            Try Again
          </button>
        </div>
      )}

      {/* Watchlist Content */}
      {!loading && !error && filteredItems.length > 0 && (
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
                {filteredItems.length} anime in {STATUS_LABELS[selectedStatus].toLowerCase()}
              </span>
            </div>
            <div style={{ color: 'rgb(156, 163, 175)', fontSize: '14px' }}>
              Total: {watchlist?.items?.length || 0} anime
            </div>
          </div>

          {/* Anime Grid */}
          <AnimeGrid>
            {filteredItems.map((item: WatchlistItemWithAnime, index) => (
              <div
                key={item.animeId._id}
                style={{ 
                  animation: `fadeIn 0.5s ease-in-out ${index * 0.1}s both`,
                  position: 'relative'
                }}
              >
                {/* Status Badge */}
                <div style={{
                  position: 'absolute',
                  top: '8px',
                  right: '8px',
                  zIndex: 10,
                  backgroundColor: 'rgba(17, 24, 39, 0.9)',
                  color: 'white',
                  padding: '4px 8px',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontWeight: '600',
                  border: '1px solid rgba(255, 255, 255, 0.2)'
                }}>
                  {STATUS_EMOJIS[item.status as keyof typeof STATUS_EMOJIS]}
                </div>
                <AnimeCard 
                  anime={item.animeId}
                  onRemoveFromWatchlist={removeFromWatchlistOptimistic}
                  onUpdateRating={updateWatchlistRatingOptimistic}
                  isInWatchlist={true}
                  watchlistStatus={item.status}
                  userRating={item.rating}
                />
              </div>
            ))}
          </AnimeGrid>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && filteredItems.length === 0 && (
        <div style={{ textAlign: 'center', padding: '80px 20px' }}>
          <div style={{
            backgroundColor: 'rgba(17, 24, 39, 0.8)',
            borderRadius: '16px',
            padding: '48px',
            maxWidth: '500px',
            margin: '0 auto'
          }}>
            <div style={{ fontSize: '64px', marginBottom: '24px' }}>
              {STATUS_EMOJIS[selectedStatus]}
            </div>
            <h3 style={{ fontSize: '24px', fontWeight: '700', color: 'white', marginBottom: '16px' }}>
              No {STATUS_LABELS[selectedStatus]}
            </h3>
            <p style={{ color: 'rgb(156, 163, 175)', fontSize: '16px', lineHeight: '1.6' }}>
              {selectedStatus === 'all' 
                ? "Start building your watchlist by exploring anime and adding them to your collection!"
                : `You don't have any anime marked as "${STATUS_LABELS[selectedStatus].toLowerCase()}".`
              }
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