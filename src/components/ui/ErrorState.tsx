'use client';

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryText?: string;
  icon?: string;
  className?: string;
}

export default function ErrorState({
  title = 'Something went wrong',
  message = 'We encountered an error while loading the content. Please try again.',
  onRetry,
  retryText = 'Try Again',
  icon = '⚠️',
  className = ''
}: ErrorStateProps) {
  return (
    <div className={`flex flex-col items-center justify-center text-center p-8 ${className}`}>
      <div className="text-6xl mb-4 animate-bounce">
        {icon}
      </div>
      
      <h3 className="text-xl font-semibold text-white mb-2">
        {title}
      </h3>
      
      <p className="text-gray-400 mb-6 max-w-md">
        {message}
      </p>
      
      {onRetry && (
        <button
          onClick={onRetry}
          className="bg-gradient-to-r from-primary-500 to-secondary-500 text-white px-6 py-3 rounded-lg font-medium hover:opacity-90 transition-opacity flex items-center gap-2"
        >
          <span>🔄</span>
          {retryText}
        </button>
      )}
    </div>
  );
}

// Specific error states for common scenarios
export function NetworkErrorState({ onRetry }: { onRetry?: () => void }) {
  return (
    <ErrorState
      title="Connection Error"
      message="Unable to connect to the server. Please check your internet connection and try again."
      onRetry={onRetry}
      icon="🌐"
    />
  );
}

export function NotFoundErrorState({ 
  title = "Content Not Found",
  message = "The content you're looking for doesn't exist or has been removed.",
  onRetry
}: { 
  title?: string;
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <ErrorState
      title={title}
      message={message}
      onRetry={onRetry}
      retryText="Go Back"
      icon="🔍"
    />
  );
}

export function AuthErrorState({ onRetry }: { onRetry?: () => void }) {
  return (
    <ErrorState
      title="Authentication Required"
      message="You need to be signed in to access this content. Please sign in and try again."
      onRetry={onRetry}
      retryText="Sign In"
      icon="🔐"
    />
  );
}

export function EmptyState({
  title = "No Content Available",
  message = "There's nothing to show here yet.",
  actionText,
  onAction,
  icon = "📭"
}: {
  title?: string;
  message?: string;
  actionText?: string;
  onAction?: () => void;
  icon?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center p-8">
      <div className="text-6xl mb-4 opacity-50">
        {icon}
      </div>
      
      <h3 className="text-xl font-semibold text-white mb-2">
        {title}
      </h3>
      
      <p className="text-gray-400 mb-6 max-w-md">
        {message}
      </p>
      
      {actionText && onAction && (
        <button
          onClick={onAction}
          className="bg-gradient-to-r from-primary-500 to-secondary-500 text-white px-6 py-3 rounded-lg font-medium hover:opacity-90 transition-opacity"
        >
          {actionText}
        </button>
      )}
    </div>
  );
}