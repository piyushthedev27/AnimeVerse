'use client';

export default function AnimeCardSkeleton() {
  return (
    <div className="glass-strong rounded-2xl overflow-hidden border border-white/10 animate-pulse">
      {/* Image Skeleton */}
      <div className="aspect-[3/4] bg-gradient-to-br from-purple-900/30 via-pink-900/30 to-blue-900/30 relative">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-pink-500/10 animate-pulse" />
        {/* Skeleton badges */}
        <div className="absolute top-3 left-3 w-16 h-6 bg-white/20 rounded-full" />
        <div className="absolute top-3 right-3 w-20 h-6 bg-white/20 rounded-full" />
      </div>
      
      {/* Content Skeleton */}
      <div className="p-5 space-y-4">
        {/* Title */}
        <div className="h-6 bg-gradient-to-r from-white/20 to-white/10 rounded-lg w-3/4" />
        
        {/* Genres */}
        <div className="flex gap-2">
          <div className="h-7 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-full w-16" />
          <div className="h-7 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-full w-20" />
          <div className="h-7 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-full w-14" />
        </div>
        
        {/* Stats row */}
        <div className="flex justify-between">
          <div className="h-8 bg-white/10 rounded-lg w-20" />
          <div className="h-8 bg-white/10 rounded-lg w-20" />
        </div>
        
        {/* Description */}
        <div className="space-y-2">
          <div className="h-4 bg-gradient-to-r from-white/20 to-white/5 rounded w-full" />
          <div className="h-4 bg-gradient-to-r from-white/20 to-white/5 rounded w-5/6" />
          <div className="h-4 bg-gradient-to-r from-white/20 to-white/5 rounded w-4/6" />
        </div>
        
        {/* Button */}
        <div className="h-12 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-xl w-full" />
      </div>
    </div>
  );
}

export function AnimeGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="anime-grid">
      {Array.from({ length: count }).map((_, index) => (
        <AnimeCardSkeleton key={index} />
      ))}
    </div>
  );
}