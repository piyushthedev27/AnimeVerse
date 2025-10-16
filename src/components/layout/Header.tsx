'use client';

import { useState, useRef, useEffect } from 'react';
import { useUser, UserButton, SignInButton } from '@clerk/nextjs';
import Button from '@/components/ui/Button';

interface HeaderProps {
  onSearch?: (query: string) => void;
  searchQuery?: string;
  showSearch?: boolean;
  className?: string;
}

export default function Header({ 
  onSearch, 
  searchQuery = '', 
  showSearch = true,
  className = '' 
}: HeaderProps) {
  const [localSearchQuery, setLocalSearchQuery] = useState(searchQuery);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState(false);
  const { isSignedIn, user, isLoaded } = useUser();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const quickActionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLocalSearchQuery(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (quickActionsRef.current && !quickActionsRef.current.contains(event.target as Node)) {
        setShowQuickActions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch && localSearchQuery.trim()) {
      onSearch(localSearchQuery.trim());
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalSearchQuery(e.target.value);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      searchInputRef.current?.blur();
      setIsSearchFocused(false);
    }
  };

  const quickSearchSuggestions = [
    'Attack on Titan',
    'Demon Slayer',
    'One Piece',
    'Naruto',
    'Death Note'
  ];

  return (
    <header className={`bg-dark-200/50 backdrop-blur-xl border-b border-gray-700/50 sticky top-0 z-30 ${className}`}>
      <div className="flex items-center justify-between px-6 py-4">
        {/* Left Section - Logo/Title (hidden on mobile when sidebar is present) */}
        <div className="hidden md:flex items-center">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-primary-500 to-secondary-500 bg-clip-text text-transparent">
            AnimeVerse
          </h1>
        </div>

        {/* Center Section - Search Bar */}
        {showSearch && (
          <div className="flex-1 max-w-2xl mx-4 relative">
            <form onSubmit={handleSearchSubmit} className="relative">
              <div className="relative">
                <input
                  ref={searchInputRef}
                  type="text"
                  value={localSearchQuery}
                  onChange={handleSearchChange}
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                  onKeyDown={handleKeyDown}
                  placeholder="Search anime titles, genres, or tags..."
                  className="w-full bg-dark-100/50 border border-gray-600/50 rounded-xl px-4 py-3 pl-12 pr-12 text-white placeholder-gray-400 focus:outline-none focus:border-primary-500/50 focus:ring-2 focus:ring-primary-500/20 transition-all duration-200"
                />
                
                {/* Search Icon */}
                <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
                  🔍
                </div>

                {/* Clear Button */}
                {localSearchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setLocalSearchQuery('');
                      if (onSearch) onSearch('');
                    }}
                    className="absolute right-12 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                  >
                    ✕
                  </button>
                )}

                {/* Search Button */}
                <button
                  type="submit"
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-primary-500/20 hover:bg-primary-500/30 text-primary-400 p-2 rounded-lg transition-colors"
                >
                  →
                </button>
              </div>

              {/* Search Suggestions Dropdown */}
              {isSearchFocused && !localSearchQuery && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-dark-200/95 backdrop-blur-xl border border-gray-700/50 rounded-xl shadow-xl z-50">
                  <div className="p-4">
                    <h3 className="text-sm font-medium text-gray-400 mb-3">Popular Searches</h3>
                    <div className="space-y-2">
                      {quickSearchSuggestions.map((suggestion, index) => (
                        <button
                          key={index}
                          onClick={() => {
                            setLocalSearchQuery(suggestion);
                            if (onSearch) onSearch(suggestion);
                          }}
                          className="w-full text-left px-3 py-2 text-gray-300 hover:text-white hover:bg-gray-700/50 rounded-lg transition-colors flex items-center gap-3"
                        >
                          <span className="text-gray-500">🔍</span>
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </form>
          </div>
        )}

        {/* Right Section - User Actions */}
        <div className="flex items-center gap-4">
          {/* Quick Actions */}
          <div className="relative" ref={quickActionsRef}>
            <button
              onClick={() => setShowQuickActions(!showQuickActions)}
              className="p-2 text-gray-400 hover:text-white hover:bg-gray-700/50 rounded-lg transition-colors"
              aria-label="Quick actions"
            >
              ⚡
            </button>

            {showQuickActions && (
              <div className="absolute top-full right-0 mt-2 w-48 bg-dark-200/95 backdrop-blur-xl border border-gray-700/50 rounded-xl shadow-xl z-50">
                <div className="p-2">
                  <button className="w-full text-left px-3 py-2 text-gray-300 hover:text-white hover:bg-gray-700/50 rounded-lg transition-colors flex items-center gap-3">
                    <span>🎲</span>
                    Random Anime
                  </button>
                  <button className="w-full text-left px-3 py-2 text-gray-300 hover:text-white hover:bg-gray-700/50 rounded-lg transition-colors flex items-center gap-3">
                    <span>📊</span>
                    My Stats
                  </button>
                  <button className="w-full text-left px-3 py-2 text-gray-300 hover:text-white hover:bg-gray-700/50 rounded-lg transition-colors flex items-center gap-3">
                    <span>⚙️</span>
                    Settings
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Notifications */}
          {isSignedIn && (
            <button className="relative p-2 text-gray-400 hover:text-white hover:bg-gray-700/50 rounded-lg transition-colors">
              🔔
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-primary-500 rounded-full animate-pulse" />
            </button>
          )}

          {/* User Authentication */}
          {!isLoaded ? (
            <div className="w-8 h-8 bg-gray-700/50 rounded-full animate-pulse" />
          ) : isSignedIn ? (
            <div className="flex items-center gap-3">
              <div className="hidden sm:block text-right">
                <p className="text-sm font-medium text-white">
                  {user.firstName || user.username || 'Anime Fan'}
                </p>
                <p className="text-xs text-gray-400">
                  Welcome back!
                </p>
              </div>
              <UserButton 
                appearance={{
                  elements: {
                    avatarBox: "w-10 h-10 border-2 border-primary-500/50 hover:border-primary-500 transition-colors rounded-full"
                  }
                }}
              />
            </div>
          ) : (
            <SignInButton mode="modal">
              <Button variant="primary" size="sm">
                Sign In
              </Button>
            </SignInButton>
          )}
        </div>
      </div>

      {/* Mobile Search Bar (when search is focused) */}
      {showSearch && isSearchFocused && (
        <div className="md:hidden px-4 pb-4">
          <div className="text-xs text-gray-400 mb-2">
            Press ESC to close search
          </div>
        </div>
      )}
    </header>
  );
}