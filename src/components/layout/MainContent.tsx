'use client';

import { ReactNode } from 'react';

interface MainContentProps {
  children: ReactNode;
  className?: string;
  sidebarCollapsed?: boolean;
}

export default function MainContent({ 
  children, 
  className = '',
  sidebarCollapsed = false 
}: MainContentProps) {
  return (
    <main 
      className={`
        min-h-screen transition-all duration-300 ease-in-out
        ${sidebarCollapsed ? 'ml-16' : 'ml-64'}
        md:${sidebarCollapsed ? 'ml-16' : 'ml-64'}
        ml-0
        ${className}
      `}
    >
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        {children}
      </div>
    </main>
  );
}