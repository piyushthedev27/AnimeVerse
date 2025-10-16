'use client';

import { ReactNode } from 'react';

interface AnimeGridProps {
  children: ReactNode;
  className?: string;
}

export default function AnimeGrid({ children, className = '' }: AnimeGridProps) {
  const gridStyles = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
    gap: '16px',
    width: '100%',
    padding: '0',
    justifyItems: 'center'
  };

  // Responsive breakpoints
  const responsiveStyles = `
    @media (max-width: 1536px) {
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 16px;
    }
    
    @media (max-width: 1200px) {
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 14px;
    }
    
    @media (max-width: 768px) {
      grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
      gap: 12px;
    }
    
    @media (max-width: 640px) {
      grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
      gap: 10px;
    }
    
    @media (max-width: 480px) {
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 12px;
      justify-content: center;
    }
  `;

  return (
    <>
      <div 
        style={gridStyles}
        className={className}
        data-anime-grid
      >
        {children}
      </div>
      <style jsx>{`
        [data-anime-grid] {
          ${responsiveStyles}
        }
      `}</style>
    </>
  );
}