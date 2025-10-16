'use client';

import { useState } from 'react';
import { AnimeCard, AnimeGrid } from '@/components/ui';
import { useAppContext } from '@/contexts/AppContext';

interface CurrentlyAiringSectionProps {
  className?: string;
}

const DAYS_OF_WEEK = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday'
];

const DAY_EMOJIS = {
  'Monday': '🌟',
  'Tuesday': '🔥',
  'Wednesday': '⚡',
  'Thursday': '💫',
  'Friday': '🎉',
  'Saturday': '🌈',
  'Sunday': '✨'
};

export default function CurrentlyAiringSection({ className: _className = '' }: CurrentlyAiringSectionProps) {
  const {
    state,
    fetchCurrentlyAiring,
    addToWatchlistOptimistic,
    removeFromWatchlistOptimistic,
    updateWatchlistRatingOptimistic,
    isAnimeInWatchlist,
    getWatchlistStatus,
    getWatchlistRating
  } = useAppContext();

  // Wrapper functions to match AnimeCard interface
  const handleAddToWatchlist = async (animeId: string) => {
    const anime = Object.values(schedule).flat().find(a => a._id === animeId);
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

  const schedule = state.currentlyAiring;
  const loading = state.loading.currentlyAiring;
  const error = state.errors.currentlyAiring;

  const [selectedDay, setSelectedDay] = useState(() => {
    const today = new Date().getDay();
    return DAYS_OF_WEEK[today === 0 ? 6 : today - 1];
  });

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
    background: 'linear-gradient(135deg, rgb(59, 130, 246), rgb(6, 182, 212))',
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
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    padding: '8px 16px',
    borderRadius: '20px',
    border: '1px solid rgba(59, 130, 246, 0.3)'
  };

  const dayTabStyles = (isSelected: boolean, _isToday: boolean) => ({
    padding: '12px 16px',
    borderRadius: '20px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
    transition: 'all 0.2s ease',
    backgroundColor: isSelected ? 'rgba(59, 130, 246, 0.2)' : 'rgba(17, 24, 39, 0.8)',
    color: isSelected ? 'rgb(147, 197, 253)' : 'rgb(156, 163, 175)',
    border: isSelected ? '1px solid rgba(59, 130, 246, 0.3)' : '1px solid rgba(255, 255, 255, 0.1)',
    position: 'relative' as const
  });

  const getTotalAiringCount = () => {
    if (!schedule) return 0;
    return Object.values(schedule).reduce((total, dayAnime) => total + dayAnime.length, 0);
  };

  const getCurrentDayAnime = () => {
    if (!schedule || !selectedDay) return [];
    return schedule[selectedDay] || [];
  };

  return (
    <div style={containerStyles}>
      {/* Section Header */}
      <div style={headerStyles}>
        <div>
          <h2 style={titleStyles}>
            📺 Currently Airing
          </h2>
          <p style={subtitleStyles}>
            Weekly schedule of ongoing anime series
          </p>
        </div>

        <div style={badgeStyles}>
          <div style={{ width: '8px', height: '8px', backgroundColor: 'rgb(59, 130, 246)', borderRadius: '50%' }} />
          <span style={{ color: 'rgb(59, 130, 246)', fontSize: '14px', fontWeight: '500' }}>Live Schedule</span>
        </div>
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
            <div style={{ color: 'rgb(59, 130, 246)', marginBottom: '8px' }}>📺 Loading airing schedule...</div>
            <p style={{ color: 'rgb(156, 163, 175)' }}>Getting the latest episode information</p>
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
                  background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.2), rgba(6, 182, 212, 0.2))'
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
            Failed to load airing schedule
          </h3>
          <p style={{ color: 'rgb(156, 163, 175)', marginBottom: '24px' }}>{error}</p>
          <button
            onClick={() => fetchCurrentlyAiring()}
            style={{
              padding: '12px 24px',
              background: 'linear-gradient(135deg, rgb(59, 130, 246), rgb(6, 182, 212))',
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

      {/* Schedule Content */}
      {!loading && !error && schedule && (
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
                {getTotalAiringCount()} anime airing this week
              </span>
            </div>
            <div style={{ color: 'rgb(156, 163, 175)', fontSize: '14px' }}>
              Schedule updates daily
            </div>
          </div>

          {/* Day Selection Tabs */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center' }}>
            {DAYS_OF_WEEK.map((day) => {
              const dayAnimeCount = schedule[day]?.length || 0;
              const isSelected = selectedDay === day;
              const isToday = day === DAYS_OF_WEEK[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1];

              return (
                <button
                  key={day}
                  onClick={() => setSelectedDay(day)}
                  style={dayTabStyles(isSelected, isToday)}
                  onMouseEnter={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
                      e.currentTarget.style.color = 'white';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.backgroundColor = 'rgba(17, 24, 39, 0.8)';
                      e.currentTarget.style.color = 'rgb(156, 163, 175)';
                    }
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span>{DAY_EMOJIS[day as keyof typeof DAY_EMOJIS]}</span>
                    <span>{day}</span>
                    {dayAnimeCount > 0 && (
                      <span style={{
                        fontSize: '12px',
                        padding: '2px 6px',
                        borderRadius: '12px',
                        backgroundColor: isSelected ? 'rgba(255, 255, 255, 0.2)' : 'rgba(59, 130, 246, 0.2)',
                        color: isSelected ? 'white' : 'rgb(59, 130, 246)'
                      }}>
                        {dayAnimeCount}
                      </span>
                    )}
                  </div>
                  {isToday && (
                    <div style={{
                      position: 'absolute',
                      top: '-2px',
                      right: '-2px',
                      width: '12px',
                      height: '12px',
                      backgroundColor: 'rgb(34, 197, 94)',
                      borderRadius: '50%'
                    }} />
                  )}
                </button>
              );
            })}
          </div>

          {/* Selected Day Content */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Day Header */}
            <div style={{ textAlign: 'center' }}>
              <h3 style={{ fontSize: '24px', fontWeight: '700', color: 'white', marginBottom: '8px' }}>
                {DAY_EMOJIS[selectedDay as keyof typeof DAY_EMOJIS]} {selectedDay}
              </h3>
              <p style={{ color: 'rgb(156, 163, 175)' }}>
                {getCurrentDayAnime().length > 0
                  ? `${getCurrentDayAnime().length} anime airing today`
                  : 'No anime airing on this day'
                }
              </p>
            </div>

            {/* Anime Grid for Selected Day */}
            {getCurrentDayAnime().length > 0 ? (
              <AnimeGrid>
                {getCurrentDayAnime().map((anime, index) => (
                  <div
                    key={anime._id}
                    style={{
                      animation: `fadeIn 0.5s ease-in-out ${index * 0.1}s both`,
                      position: 'relative'
                    }}
                  >
                    {/* Airing Status Badge */}
                    <div style={{
                      position: 'absolute',
                      top: '8px',
                      left: '8px',
                      zIndex: 10,
                      background: 'linear-gradient(135deg, rgb(34, 197, 94), rgb(16, 185, 129))',
                      color: 'white',
                      padding: '4px 8px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: '700',
                      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                      border: '1px solid rgba(255, 255, 255, 0.2)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}>
                      <div style={{
                        width: '6px',
                        height: '6px',
                        backgroundColor: 'white',
                        borderRadius: '50%'
                      }} />
                      <span>LIVE</span>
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
            ) : (
              <div style={{ textAlign: 'center', padding: '64px 20px' }}>
                <div style={{
                  backgroundColor: 'rgba(17, 24, 39, 0.8)',
                  borderRadius: '16px',
                  padding: '48px',
                  maxWidth: '400px',
                  margin: '0 auto'
                }}>
                  <div style={{ fontSize: '64px', marginBottom: '16px' }}>📺</div>
                  <h3 style={{ fontSize: '20px', fontWeight: '700', color: 'white', marginBottom: '8px' }}>
                    No Anime Airing
                  </h3>
                  <p style={{ color: 'rgb(156, 163, 175)' }}>
                    No anime scheduled to air on {selectedDay}. Check other days!
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && (!schedule || Object.keys(schedule).length === 0) && (
        <div style={{ textAlign: 'center', padding: '80px 20px' }}>
          <div style={{
            backgroundColor: 'rgba(17, 24, 39, 0.8)',
            borderRadius: '16px',
            padding: '48px',
            maxWidth: '500px',
            margin: '0 auto'
          }}>
            <div style={{ fontSize: '64px', marginBottom: '24px' }}>📺</div>
            <h3 style={{ fontSize: '30px', fontWeight: '700', color: 'white', marginBottom: '16px' }}>
              No Schedule Data
            </h3>
            <p style={{ color: 'rgb(156, 163, 175)', fontSize: '18px', lineHeight: '1.6', marginBottom: '32px' }}>
              We&apos;re currently updating our airing schedule. Check back soon for the latest episodes!
            </p>
            <button
              onClick={() => fetchCurrentlyAiring()}
              style={{
                padding: '12px 24px',
                background: 'linear-gradient(135deg, rgb(59, 130, 246), rgb(6, 182, 212))',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '600'
              }}
            >
              🔄 Refresh Schedule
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
  );
}