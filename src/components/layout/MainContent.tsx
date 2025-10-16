'use client';

import { ReactNode } from 'react';

interface MainContentProps {
  children: ReactNode;
}

export default function MainContent({ children }: MainContentProps) {
  const mainStyles = {
    minHeight: '100vh',
    transition: 'all 0.3s ease',
    position: 'relative' as const
  };

  const containerStyles = {
    position: 'relative' as const,
    zIndex: 10,
    maxWidth: '1400px',
    margin: '0 auto',
    minHeight: 'calc(100vh - 80px)'
  };

  return (
    <main style={mainStyles}>
      <div style={containerStyles}>
        {children}
      </div>
    </main>
  );
}