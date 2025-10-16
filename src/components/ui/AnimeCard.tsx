'use client';

import { useState } from 'react';
import Image from 'next/image';
import { AnimeCardProps } from '@/types';

export default function AnimeCard({
  anime,
  onAddToWatchlist,
  onRemoveFromWatchlist,
  isInWatchlist = false,
  watchlistStatus
}: AnimeCardProps) {
  const [imageError, setImageError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ongoing':
        return 'text-green-400 bg-green-400/10';
      case 'completed':
        return 'text-blue-400 bg-blue-400/10';
      default:
        return 'text-gray-400 bg-gray-400/10';
    }
  };

  const getWatchlistStatusColor = (status?: string) => {
    switch (status) {
      case 'watching':
        return 'text-green-400 bg-green-400/10';
      case 'completed':
        return 'text-blue-400 bg-blue-400/10';
      case 'plan-to-watch':
        return 'text-yellow-400 bg-yellow-400/10';
      default:
        return 'text-gray-400 bg-gray-400/10';
    }
  };

  return (
    <div className="group relative bg-dark-200/50 backdrop-blur-lg border border-gray-700/50 rounded-xl overflow-hidden hover:border-primary-500/50 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-primary-500/20">
      {/* Image Container */}
      <div className="relative aspect-[3/4] overflow-hidden">
        {!imageError ? (
          <Image
            src={anime.imageUrl}
            alt={anime.title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-110"
            onError={() => setImageError(true)}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-dark-100 to-dark-200 flex items-center justify-center">
            <div className="text-center text-gray-500">
              <div className="text-4xl mb-2">🎭</div>
              <p className="text-sm">Image not available</p>
            </div>
          </div>
        )}
        
        {/* Overlay with gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        {/* Status Badge */}
        <div className={`absolute top-2 right-2 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(anime.status)}`}>
          {anime.status}
        </div>

        {/* Rating Badge */}
        <div className="absolute top-2 left-2 bg-black/70 backdrop-blur-sm px-2 py-1 rounded-full flex items-center gap-1">
          <span className="text-yellow-400">⭐</span>
          <span className="text-white text-sm font-medium">{anime.rating.toFixed(1)}</span>
        </div>

        {/* Watchlist Status Badge */}
        {watchlistStatus && (
          <div className={`absolute bottom-2 left-2 px-2 py-1 rounded-full text-xs font-medium ${getWatchlistStatusColor(watchlistStatus)}`}>
            {watchlistStatus.replace('-', ' ')}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Title */}
        <h3 className="font-semibold text-white mb-2 line-clamp-2 group-hover:text-primary-500 transition-colors">
          {anime.title}
        </h3>

        {/* Genres */}
        <div className="flex flex-wrap gap-1 mb-3">
          {anime.genre.slice(0, 3).map((genre, index) => (
            <span
              key={index}
              className="px-2 py-1 bg-accent-500/20 text-accent-400 text-xs rounded-full border border-accent-500/30"
            >
              {genre}
            </span>
          ))}
          {anime.genre.length > 3 && (
            <span className="px-2 py-1 bg-gray-500/20 text-gray-400 text-xs rounded-full">
              +{anime.genre.length - 3}
            </span>
          )}
        </div>

        {/* Episode Count */}
        <div className="flex items-center justify-between mb-3 text-sm text-gray-400">
          <span className="flex items-center gap-1">
            <span>📺</span>
            {anime.episodeCount} episodes
          </span>
        </div>

        {/* Description */}
        <p className="text-gray-300 text-sm line-clamp-3 mb-4">
          {anime.description}
        </p>

        {/* Action Button */}
        {(onAddToWatchlist || onRemoveFromWatchlist) && (
          <button
            onClick={handleWatchlistAction}
            disabled={isLoading}
            className={`w-full py-2 px-4 rounded-lg font-medium transition-all duration-200 ${
              isInWatchlist
                ? 'bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 hover:border-red-500/50'
                : 'bg-primary-500/20 text-primary-400 border border-primary-500/30 hover:bg-primary-500/30 hover:border-primary-500/50'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {isLoading ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                Loading...
              </div>
            ) : isInWatchlist ? (
              'Remove from Watchlist'
            ) : (
              'Add to Watchlist'
            )}
          </button>
        )}
      </div>
    </div>
  );
}