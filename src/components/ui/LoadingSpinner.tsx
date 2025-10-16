'use client';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  color?: 'primary' | 'secondary' | 'accent' | 'white';
  text?: string;
  className?: string;
}

export default function LoadingSpinner({ 
  size = 'md', 
  color = 'primary', 
  text,
  className = '' 
}: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16'
  };

  const colorClasses = {
    primary: 'border-primary-500 border-t-transparent',
    secondary: 'border-secondary-500 border-t-transparent',
    accent: 'border-accent-500 border-t-transparent',
    white: 'border-white border-t-transparent'
  };

  const textSizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
    xl: 'text-xl'
  };

  return (
    <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
      <div 
        className={`
          ${sizeClasses[size]} 
          ${colorClasses[color]} 
          border-2 rounded-full animate-spin
        `}
      />
      {text && (
        <p className={`text-gray-300 ${textSizeClasses[size]} animate-pulse`}>
          {text}
        </p>
      )}
    </div>
  );
}

// Skeleton loader for anime cards
export function AnimeCardSkeleton() {
  return (
    <div className="bg-dark-200/50 backdrop-blur-lg border border-gray-700/50 rounded-xl overflow-hidden animate-pulse">
      {/* Image skeleton */}
      <div className="aspect-[3/4] bg-gray-700/50" />
      
      {/* Content skeleton */}
      <div className="p-4 space-y-3">
        {/* Title skeleton */}
        <div className="h-5 bg-gray-700/50 rounded w-3/4" />
        
        {/* Genres skeleton */}
        <div className="flex gap-2">
          <div className="h-6 bg-gray-700/50 rounded-full w-16" />
          <div className="h-6 bg-gray-700/50 rounded-full w-20" />
          <div className="h-6 bg-gray-700/50 rounded-full w-14" />
        </div>
        
        {/* Episode count skeleton */}
        <div className="h-4 bg-gray-700/50 rounded w-24" />
        
        {/* Description skeleton */}
        <div className="space-y-2">
          <div className="h-3 bg-gray-700/50 rounded w-full" />
          <div className="h-3 bg-gray-700/50 rounded w-4/5" />
          <div className="h-3 bg-gray-700/50 rounded w-3/5" />
        </div>
        
        {/* Button skeleton */}
        <div className="h-10 bg-gray-700/50 rounded-lg w-full" />
      </div>
    </div>
  );
}

// Grid skeleton for multiple anime cards
export function AnimeGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, index) => (
        <AnimeCardSkeleton key={index} />
      ))}
    </div>
  );
}