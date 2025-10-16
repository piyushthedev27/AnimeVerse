'use client';

import { useState } from 'react';
import Image from 'next/image';
import { AnimeCardProps } from '@/types';

export default function AnimeCard({
  anime,
  onAddToWatchlist,
  onRemoveFromWatchlist,
  onUpdateRating,
  isInWatchlist = false,
  watchlistStatus: _watchlistStatus,
  userRating
}: AnimeCardProps) {
  const [imageError, setImageError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [_showRatingInput, _setShowRatingInput] = useState(false);
  const [tempRating, setTempRating] = useState(userRating || 0);
  const [isRatingLoading, setIsRatingLoading] = useState(false);

  const handleWatchlistAction = async () => {
    setIsLoading(true);
    try {
      if (isInWatchlist && onRemoveFromWatchlist) {
        await onRemoveFromWatchlist(anime._id);
      } else if (!isInWatchlist && onAddToWatchlist) {
        await onAddToWatchlist(anime._id);
      }
    } catch (error) {
      console.error('Watchlist action failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRatingSubmit = async (rating: number) => {
    if (!onUpdateRating) return;
    
    setIsRatingLoading(true);
    try {
      await onUpdateRating(anime._id, rating);
      setShowRatingInput(false);
    } catch (error) {
      console.error('Rating update failed:', error);
      setTempRating(userRating || 0); // Reset to original rating on error
    } finally {
      setIsRatingLoading(false);
    }
  };

  const handleStarClick = (rating: number) => {
    setTempRating(rating);
    handleRatingSubmit(rating);
  };

  const handleStarHover = (rating: number) => {
    if (!isRatingLoading) {
      setTempRating(rating);
    }
  };

  const handleStarLeave = () => {
    if (!isRatingLoading) {
      setTempRating(userRating || 0);
    }
  };

  const cardStyles = {
    width: '220px',
    maxWidth: '100%',
    backgroundColor: 'rgba(17, 24, 39, 0.9)',
    backdropFilter: 'blur(8px)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '12px',
    overflow: 'hidden',
    transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
    cursor: 'pointer',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
    position: 'relative' as const,
    transformStyle: 'preserve-3d' as const
  };

  const cardHoverStyles = {
    transform: 'translateY(-12px) scale(1.03) rotateX(5deg)',
    borderColor: 'rgba(255, 107, 157, 0.4)',
    boxShadow: '0 25px 50px rgba(255, 107, 157, 0.4), 0 15px 30px rgba(120, 119, 198, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
  };

  const imageContainerStyles = {
    position: 'relative' as const,
    width: '100%',
    height: '240px',
    overflow: 'hidden'
  };

  const contentStyles = {
    padding: '12px'
  };

  const titleStyles = {
    color: 'white',
    fontSize: '14px',
    fontWeight: '600',
    marginBottom: '6px',
    lineHeight: '1.3',
    display: '-webkit-box',
    WebkitLineClamp: 1,
    WebkitBoxOrient: 'vertical' as const,
    overflow: 'hidden'
  };

  const genreContainerStyles = {
    display: 'flex',
    flexWrap: 'wrap' as const,
    gap: '4px',
    marginBottom: '8px'
  };

  const genreTagStyles = {
    padding: '2px 6px',
    backgroundColor: 'rgba(147, 51, 234, 0.2)',
    color: 'rgb(196, 181, 253)',
    fontSize: '10px',
    fontWeight: '500',
    borderRadius: '8px',
    border: '1px solid rgba(147, 51, 234, 0.3)',
    textTransform: 'capitalize' as const
  };

  const statsRowStyles = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px',
    fontSize: '11px',
    color: 'rgb(156, 163, 175)'
  };

  const statItemStyles = {
    display: 'flex',
    alignItems: 'center',
    gap: '3px',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: '3px 6px',
    borderRadius: '4px'
  };

  const buttonStyles = {
    width: '100%',
    padding: '6px 8px',
    borderRadius: '6px',
    fontSize: '11px',
    fontWeight: '600',
    border: 'none',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '4px'
  };

  const addButtonStyles = {
    ...buttonStyles,
    backgroundColor: 'rgba(147, 51, 234, 0.2)',
    color: 'rgb(196, 181, 253)',
    border: '1px solid rgba(147, 51, 234, 0.3)'
  };

  const removeButtonStyles = {
    ...buttonStyles,
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    color: 'rgb(252, 165, 165)',
    border: '1px solid rgba(239, 68, 68, 0.3)'
  };

  const ratingBadgeStyles = {
    position: 'absolute' as const,
    top: '6px',
    left: '6px',
    backgroundColor: 'rgba(245, 158, 11, 0.95)',
    color: 'white',
    padding: '2px 6px',
    borderRadius: '8px',
    fontSize: '10px',
    fontWeight: '600',
    display: 'flex',
    alignItems: 'center',
    gap: '2px',
    backdropFilter: 'blur(4px)'
  };

  const statusBadgeStyles = {
    position: 'absolute' as const,
    top: '6px',
    right: '6px',
    padding: '2px 6px',
    borderRadius: '8px',
    fontSize: '9px',
    fontWeight: '600',
    backdropFilter: 'blur(4px)',
    backgroundColor: anime.status === 'ongoing' ? 'rgba(34, 197, 94, 0.95)' : 'rgba(59, 130, 246, 0.95)',
    color: 'white'
  };

  const StarRating = ({ rating, onRate, onHover, onLeave, interactive = false, loading = false }: {
    rating: number;
    onRate?: (rating: number) => void;
    onHover?: (rating: number) => void;
    onLeave?: () => void;
    interactive?: boolean;
    loading?: boolean;
  }) => {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onClick={() => interactive && onRate && !loading ? onRate(star) : undefined}
            onMouseEnter={() => interactive && onHover && !loading ? onHover(star) : undefined}
            onMouseLeave={() => interactive && onLeave && !loading ? onLeave() : undefined}
            disabled={loading}
            style={{
              background: 'none',
              border: 'none',
              cursor: interactive && !loading ? 'pointer' : 'default',
              fontSize: '14px',
              color: star <= rating ? '#fbbf24' : 'rgba(255, 255, 255, 0.3)',
              transition: 'all 0.2s ease',
              padding: '2px',
              opacity: loading ? 0.5 : 1,
              transform: interactive && star <= rating ? 'scale(1.1)' : 'scale(1)',
              filter: star <= rating ? 'drop-shadow(0 0 4px #fbbf24)' : 'none'
            }}
          >
            ⭐
          </button>
        ))}
        {loading && (
          <div style={{
            marginLeft: '8px',
            width: '12px',
            height: '12px',
            border: '2px solid rgba(255, 255, 255, 0.3)',
            borderTop: '2px solid #fbbf24',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite'
          }} />
        )}
      </div>
    );
  };

  return (
    <div 
      style={cardStyles}
      onMouseEnter={(e) => {
        setIsHovered(true);
        Object.assign(e.currentTarget.style, cardHoverStyles);
      }}
      onMouseLeave={(e) => {
        setIsHovered(false);
        Object.assign(e.currentTarget.style, cardStyles);
      }}
    >
      {/* Image Container */}
      <div style={imageContainerStyles}>
        {!imageError ? (
          <Image
            src={anime.imageUrl}
            alt={anime.title}
            fill
            style={{ objectFit: 'cover' }}
            onError={() => setImageError(true)}
            sizes="280px"
          />
        ) : (
          <div style={{
            width: '100%',
            height: '100%',
            background: 'linear-gradient(135deg, rgba(147, 51, 234, 0.3), rgba(219, 39, 119, 0.3))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            color: 'rgba(255, 255, 255, 0.7)'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '8px' }}>🎭</div>
            <p style={{ fontSize: '14px', fontWeight: '600', textAlign: 'center', padding: '0 16px' }}>
              {anime.title}
            </p>
          </div>
        )}
        
        {/* Rating Badge */}
        <div style={ratingBadgeStyles}>
          <span>⭐</span>
          <span>{anime.rating.toFixed(1)}</span>
        </div>

        {/* Status Badge */}
        <div style={statusBadgeStyles}>
          {anime.status === 'ongoing' ? '📺 Ongoing' : '✅ Completed'}
        </div>
      </div>

      {/* Content */}
      <div style={contentStyles}>
        {/* Title */}
        <h3 style={titleStyles}>{anime.title}</h3>

        {/* Genres */}
        <div style={genreContainerStyles}>
          {anime.genre.slice(0, 2).map((genre, index) => (
            <span key={index} style={genreTagStyles}>
              {genre.toLowerCase()}
            </span>
          ))}
          {anime.genre.length > 2 && (
            <span style={{...genreTagStyles, backgroundColor: 'rgba(107, 114, 128, 0.2)', color: 'rgb(156, 163, 175)', borderColor: 'rgba(107, 114, 128, 0.3)'}}>
              +{anime.genre.length - 2}
            </span>
          )}
        </div>

        {/* Stats Row */}
        <div style={statsRowStyles}>
          <div style={statItemStyles}>
            <span>📺</span>
            <span>{anime.episodeCount} eps</span>
          </div>
          <div style={statItemStyles}>
            <span>👥</span>
            <span>{Math.round(anime.popularity / 100)}k</span>
          </div>
        </div>

        {/* User Rating Section - Only show for watchlist items */}
        {isInWatchlist && onUpdateRating && (
          <div style={{
            padding: '8px 0',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            marginTop: '8px'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '6px'
            }}>
              <span style={{
                fontSize: '11px',
                color: 'rgb(156, 163, 175)',
                fontWeight: '500'
              }}>
                Your Rating:
              </span>
              {userRating && (
                <span style={{
                  fontSize: '10px',
                  color: '#fbbf24',
                  fontWeight: '600'
                }}>
                  {userRating}/5
                </span>
              )}
            </div>
            <StarRating
              rating={tempRating}
              onRate={handleStarClick}
              onHover={handleStarHover}
              onLeave={handleStarLeave}
              interactive={true}
              loading={isRatingLoading}
            />
          </div>
        )}

        {/* Action Button */}
        {(onAddToWatchlist || onRemoveFromWatchlist) && (
          <button
            onClick={handleWatchlistAction}
            disabled={isLoading}
            style={{
              ...isInWatchlist ? removeButtonStyles : addButtonStyles,
              marginTop: isInWatchlist && onUpdateRating ? '8px' : '0'
            }}
            onMouseEnter={(e) => {
              if (!isLoading) {
                e.currentTarget.style.transform = 'translateY(-2px) scale(1.02)';
                e.currentTarget.style.boxShadow = isInWatchlist 
                  ? '0 8px 20px rgba(239, 68, 68, 0.4)' 
                  : '0 8px 20px rgba(147, 51, 234, 0.4)';
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0) scale(1)';
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            {isLoading ? (
              <>
                <div style={{
                  width: '14px',
                  height: '14px',
                  border: '2px solid currentColor',
                  borderTop: '2px solid transparent',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite'
                }} />
                <span>Loading...</span>
              </>
            ) : isInWatchlist ? (
              <>
                <span>❌</span>
                <span>Remove</span>
              </>
            ) : (
              <>
                <span>➕</span>
                <span>Add to Watchlist</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Shimmer effect overlay */}
      {isHovered && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: '-100%',
          width: '100%',
          height: '100%',
          background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent)',
          animation: 'shimmer 0.8s ease-out',
          zIndex: 1,
          pointerEvents: 'none'
        }} />
      )}

      <style jsx>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        @keyframes shimmer {
          0% { left: -100%; }
          100% { left: 100%; }
        }
      `}</style>
    </div>
  );
}