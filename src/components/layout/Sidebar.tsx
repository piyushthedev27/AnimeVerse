'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';

interface SidebarProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
  className?: string;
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

export default function Sidebar({ activeSection, onSectionChange, className = '' }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const { isSignedIn } = useUser();

  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) {
        setIsCollapsed(true);
      }
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const filteredItems = navigationItems.filter(item => 
    !item.requiresAuth || isSignedIn
  );

  return (
    <>
      {/* Mobile Overlay */}
      {isMobile && !isCollapsed && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setIsCollapsed(true)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`
          fixed left-0 top-0 h-full bg-dark-200/80 backdrop-blur-xl border-r border-gray-700/50 z-50 transition-all duration-300 ease-in-out
          ${isCollapsed ? 'w-16' : 'w-64'}
          ${isMobile && isCollapsed ? '-translate-x-full' : 'translate-x-0'}
          ${className}
        `}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-700/50">
          {!isCollapsed && (
            <h1 className="text-xl font-bold bg-gradient-to-r from-primary-500 to-secondary-500 bg-clip-text text-transparent">
              AnimeVerse
            </h1>
          )}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-2 rounded-lg hover:bg-gray-700/50 transition-colors text-gray-400 hover:text-white"
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? '→' : '←'}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            {filteredItems.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => {
                    onSectionChange(item.id);
                    if (isMobile) setIsCollapsed(true);
                  }}
                  className={`
                    w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 text-left
                    ${activeSection === item.id
                      ? 'bg-gradient-to-r from-primary-500/20 to-secondary-500/20 text-white border border-primary-500/30 shadow-lg shadow-primary-500/10'
                      : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
                    }
                  `}
                  title={isCollapsed ? item.label : undefined}
                >
                  <span className="text-xl flex-shrink-0">{item.icon}</span>
                  {!isCollapsed && (
                    <span className="font-medium truncate">{item.label}</span>
                  )}
                  {!isCollapsed && activeSection === item.id && (
                    <div className="ml-auto w-2 h-2 bg-primary-500 rounded-full animate-pulse" />
                  )}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {/* User Section */}
        {isSignedIn && (
          <div className="p-4 border-t border-gray-700/50">
            {!isCollapsed && (
              <div className="text-xs text-gray-500 mb-2">
                Signed in as anime fan
              </div>
            )}
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full flex items-center justify-center text-white font-semibold">
                👤
              </div>
              {!isCollapsed && (
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">
                    Profile
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="p-4 border-t border-gray-700/50">
          {!isCollapsed && (
            <div className="text-xs text-gray-500 text-center">
              AnimeVerse v1.0
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Menu Button */}
      {isMobile && isCollapsed && (
        <button
          onClick={() => setIsCollapsed(false)}
          className="fixed top-4 left-4 z-40 p-2 bg-dark-200/80 backdrop-blur-sm border border-gray-700/50 rounded-lg text-white hover:bg-gray-700/50 transition-colors md:hidden"
          aria-label="Open menu"
        >
          ☰
        </button>
      )}
    </>
  );
}