'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';

interface SidebarProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
}

interface NavigationItem {
  id: string;
  label: string;
  icon: string;
  requiresAuth?: boolean;
}

const navigationItems: NavigationItem[] = [
  { id: 'home', label: 'Home', icon: '🏠' },
  { id: 'recommendations', label: 'For You', icon: '🎯', requiresAuth: true },
  { id: 'trending', label: 'Trending', icon: '🔥' },
  { id: 'currently-airing', label: 'Currently Airing', icon: '📺' },
  { id: 'watchlist', label: 'My Watchlist', icon: '📚', requiresAuth: true },
  { id: 'search', label: 'Search Anime', icon: '🔍' },
];

export default function Sidebar({ activeSection, onSectionChange }: SidebarProps) {
  const [isMobile, setIsMobile] = useState(false);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const { isSignedIn } = useUser();

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const sidebarStyles = {
    position: 'fixed' as const,
    top: 0,
    left: 0,
    height: '100vh',
    width: isMobile ? '60px' : '180px',
    backgroundColor: 'rgba(17, 24, 39, 0.95)',
    backdropFilter: 'blur(10px)',
    borderRight: '1px solid rgba(255, 255, 255, 0.1)',
    transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
    zIndex: 1000,
    display: 'flex',
    flexDirection: 'column' as const,
    padding: '12px 8px',
    boxShadow: '4px 0 20px rgba(0, 0, 0, 0.3)'
  };

  const logoStyles = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: isMobile ? 'center' : 'flex-start',
    gap: '8px',
    padding: '12px 8px',
    marginBottom: '20px',
    borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
    transition: 'all 0.3s ease'
  };

  const logoIconStyles = {
    width: '32px',
    height: '32px',
    borderRadius: '8px',
    background: 'linear-gradient(135deg, rgb(219, 39, 119), rgb(147, 51, 234))',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '16px',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 12px rgba(219, 39, 119, 0.3)'
  };

  const logoTextStyles = {
    color: 'white',
    fontSize: '16px',
    fontWeight: '700',
    display: isMobile ? 'none' : 'block',
    background: 'linear-gradient(135deg, white, rgb(196, 181, 253))',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent'
  };

  const navItemStyles = (isActive: boolean, isHovered: boolean) => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: isMobile ? 'center' : 'flex-start',
    gap: '8px',
    padding: '10px 12px',
    marginBottom: '6px',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    backgroundColor: isActive 
      ? 'rgba(147, 51, 234, 0.2)' 
      : isHovered 
        ? 'rgba(255, 255, 255, 0.08)' 
        : 'transparent',
    color: isActive 
      ? 'rgb(196, 181, 253)' 
      : isHovered 
        ? 'white' 
        : 'rgb(156, 163, 175)',
    border: isActive 
      ? '1px solid rgba(147, 51, 234, 0.4)' 
      : '1px solid transparent',
    fontSize: '14px',
    fontWeight: '500',
    transform: isHovered ? 'translateX(4px) scale(1.02)' : 'translateX(0) scale(1)',
    boxShadow: isActive 
      ? '0 4px 12px rgba(147, 51, 234, 0.3)' 
      : isHovered 
        ? '0 2px 8px rgba(255, 255, 255, 0.1)' 
        : 'none'
  });

  const iconStyles = (isActive: boolean, isHovered: boolean) => ({
    fontSize: '16px',
    transition: 'all 0.3s ease',
    transform: isHovered ? 'scale(1.2) rotate(5deg)' : 'scale(1) rotate(0deg)',
    filter: isActive ? 'drop-shadow(0 0 8px currentColor)' : 'none'
  });

  const filteredItems = navigationItems.filter(item =>
    !item.requiresAuth || isSignedIn
  );

  return (
    <aside style={sidebarStyles}>
      {/* Logo */}
      <div 
        style={logoStyles}
        onMouseEnter={(e) => {
          const icon = e.currentTarget.querySelector('.logo-icon') as HTMLElement;
          if (icon) {
            icon.style.transform = 'scale(1.1) rotate(10deg)';
            icon.style.boxShadow = '0 6px 20px rgba(219, 39, 119, 0.5)';
          }
        }}
        onMouseLeave={(e) => {
          const icon = e.currentTarget.querySelector('.logo-icon') as HTMLElement;
          if (icon) {
            icon.style.transform = 'scale(1) rotate(0deg)';
            icon.style.boxShadow = '0 4px 12px rgba(219, 39, 119, 0.3)';
          }
        }}
      >
        <div className="logo-icon" style={logoIconStyles}>
          <span style={{ color: 'white' }}>⭐</span>
        </div>
        <h1 style={logoTextStyles}>AnimeVerse</h1>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1 }}>
        {filteredItems.map((item, index) => (
          <div
            key={item.id}
            style={{
              ...navItemStyles(activeSection === item.id, hoveredItem === item.id),
              animationDelay: `${index * 0.1}s`
            }}
            onClick={() => onSectionChange(item.id)}
            onMouseEnter={() => setHoveredItem(item.id)}
            onMouseLeave={() => setHoveredItem(null)}
          >
            <span style={iconStyles(activeSection === item.id, hoveredItem === item.id)}>
              {item.icon}
            </span>
            {!isMobile && (
              <span style={{
                transition: 'all 0.3s ease',
                opacity: hoveredItem === item.id ? 1 : 0.9
              }}>
                {item.label}
              </span>
            )}
            
            {/* Active indicator */}
            {activeSection === item.id && (
              <div style={{
                position: 'absolute',
                right: '4px',
                width: '3px',
                height: '20px',
                background: 'linear-gradient(135deg, rgb(219, 39, 119), rgb(147, 51, 234))',
                borderRadius: '2px',
                animation: 'pulse 2s ease-in-out infinite'
              }} />
            )}
          </div>
        ))}
      </nav>

      {/* User status indicator */}
      <div style={{
        padding: '12px 8px',
        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: isMobile ? 'center' : 'flex-start',
        gap: '8px'
      }}>
        <div style={{
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          backgroundColor: isSignedIn ? '#10b981' : '#6b7280',
          boxShadow: isSignedIn ? '0 0 8px #10b981' : 'none',
          animation: isSignedIn ? 'pulse 2s ease-in-out infinite' : 'none'
        }} />
        {!isMobile && (
          <span style={{
            fontSize: '12px',
            color: isSignedIn ? '#10b981' : '#6b7280',
            fontWeight: '500'
          }}>
            {isSignedIn ? 'Signed In' : 'Guest'}
          </span>
        )}
      </div>

      <style jsx>{`
        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }
      `}</style>
    </aside>
  );
}