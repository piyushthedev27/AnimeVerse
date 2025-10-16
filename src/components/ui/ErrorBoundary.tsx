'use client';

import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ComponentType<{ error: Error; retry: () => void }>;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    this.setState({
      error,
      errorInfo,
    });

    // Log error to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error('ErrorBoundary caught an error:', error, errorInfo);
    }

    // Call optional error handler
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
  }

  retry = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  render() {
    if (this.state.hasError && this.state.error) {
      // Use custom fallback component if provided
      if (this.props.fallback) {
        const FallbackComponent = this.props.fallback;
        return <FallbackComponent error={this.state.error} retry={this.retry} />;
      }

      // Default error UI
      return (
        <div style={{
          backgroundColor: 'rgba(17, 24, 39, 0.9)',
          borderRadius: '16px',
          padding: '48px',
          textAlign: 'center',
          border: '1px solid rgba(239, 68, 68, 0.2)',
          margin: '20px',
          maxWidth: '600px',
          marginLeft: 'auto',
          marginRight: 'auto'
        }}>
          <div style={{ fontSize: '64px', marginBottom: '24px' }}>💥</div>
          <h2 style={{ 
            fontSize: '24px', 
            fontWeight: '700', 
            color: 'rgb(248, 113, 113)', 
            marginBottom: '16px' 
          }}>
            Something went wrong
          </h2>
          <p style={{ 
            color: 'rgb(209, 213, 219)', 
            marginBottom: '24px',
            fontSize: '16px',
            lineHeight: '1.5'
          }}>
            {this.state.error.message || 'An unexpected error occurred'}
          </p>
          
          {process.env.NODE_ENV === 'development' && this.state.errorInfo && (
            <details style={{ 
              marginBottom: '24px', 
              textAlign: 'left',
              backgroundColor: 'rgba(0, 0, 0, 0.3)',
              padding: '16px',
              borderRadius: '8px',
              fontSize: '12px',
              color: 'rgb(156, 163, 175)'
            }}>
              <summary style={{ cursor: 'pointer', marginBottom: '8px', color: 'white' }}>
                Error Details (Development)
              </summary>
              <pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                {this.state.error.stack}
                {'\n\nComponent Stack:'}
                {this.state.errorInfo.componentStack}
              </pre>
            </details>
          )}
          
          <button
            onClick={this.retry}
            style={{
              padding: '12px 24px',
              background: 'linear-gradient(135deg, rgb(239, 68, 68), rgb(220, 38, 38))',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-1px)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(239, 68, 68, 0.3)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            Try Again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

// Functional wrapper for easier use
export function withErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  errorBoundaryProps?: Omit<ErrorBoundaryProps, 'children'>
) {
  const WrappedComponent = (props: P) => (
    <ErrorBoundary {...errorBoundaryProps}>
      <Component {...props} />
    </ErrorBoundary>
  );

  WrappedComponent.displayName = `withErrorBoundary(${Component.displayName || Component.name})`;
  return WrappedComponent;
}

// Specific error fallback components
export function AnimeLoadingError({ error, retry }: { error: Error; retry: () => void }) {
  return (
    <div style={{
      backgroundColor: 'rgba(17, 24, 39, 0.8)',
      borderRadius: '16px',
      padding: '32px',
      textAlign: 'center',
      border: '1px solid rgba(239, 68, 68, 0.2)'
    }}>
      <div style={{ fontSize: '48px', marginBottom: '16px' }}>😞</div>
      <h3 style={{ fontSize: '18px', fontWeight: '600', color: 'rgb(248, 113, 113)', marginBottom: '8px' }}>
        Failed to load anime
      </h3>
      <p style={{ color: 'rgb(156, 163, 175)', marginBottom: '16px', fontSize: '14px' }}>
        {error.message}
      </p>
      <button
        onClick={retry}
        style={{
          padding: '8px 16px',
          background: 'linear-gradient(135deg, rgb(147, 51, 234), rgb(219, 39, 119))',
          color: 'white',
          border: 'none',
          borderRadius: '6px',
          cursor: 'pointer',
          fontSize: '12px',
          fontWeight: '600'
        }}
      >
        Retry
      </button>
    </div>
  );
}

export function SearchError({ error, retry }: { error: Error; retry: () => void }) {
  return (
    <div style={{
      backgroundColor: 'rgba(17, 24, 39, 0.8)',
      borderRadius: '16px',
      padding: '32px',
      textAlign: 'center',
      border: '1px solid rgba(239, 68, 68, 0.2)'
    }}>
      <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔍</div>
      <h3 style={{ fontSize: '18px', fontWeight: '600', color: 'rgb(248, 113, 113)', marginBottom: '8px' }}>
        Search failed
      </h3>
      <p style={{ color: 'rgb(156, 163, 175)', marginBottom: '16px', fontSize: '14px' }}>
        {error.message}
      </p>
      <button
        onClick={retry}
        style={{
          padding: '8px 16px',
          background: 'linear-gradient(135deg, rgb(59, 130, 246), rgb(147, 51, 234))',
          color: 'white',
          border: 'none',
          borderRadius: '6px',
          cursor: 'pointer',
          fontSize: '12px',
          fontWeight: '600'
        }}
      >
        Try Again
      </button>
    </div>
  );
}

export default ErrorBoundary;