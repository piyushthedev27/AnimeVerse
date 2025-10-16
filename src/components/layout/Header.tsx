'use client';

import { useState, useEffect } from 'react';
import { useUser, UserButton, SignInButton } from '@clerk/nextjs';

interface HeaderProps {
  onSearch?: (query: string) => void;
  searchQuery?: string;
  showSearch?: boolean;
}

export default function Header({
  onSearch,
  searchQuery = '',
  showSearch = true
}: HeaderProps) {
  const [localSearchQuery, setLocalSearchQuery] = useState(searchQuery);
  const { isSignedIn, isLoaded } = useUser();

  useEffect(() => {
    setLocalSearchQuery(searchQuery);
  }, [searchQuery]);

  const headerStyles = {
    position: 'sticky' as const,
    top: 0,
    zIndex: 50,
    backgroundColor: 'rgba(17, 24, 39, 0.95)',
    backdropFilter: 'blur(10px)',
    borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
    padding: '16px 24px'
  };

  const containerStyles = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '16px',
    maxWidth: '100%'
  };

  const searchContainerStyles = {
    flex: 1,
    maxWidth: '500px',
    position: 'relative' as const
  };

  const searchInputStyles = {
    width: '100%',
    padding: '12px 16px',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '12px',
    color: 'white',
    fontSize: '14px',
    outline: 'none',
    transition: 'all 0.2s ease'
  };

  const authButtonStyles = {
    padding: '8px 16px',
    backgroundColor: 'rgba(147, 51, 234, 0.2)',
    color: 'rgb(196, 181, 253)',
    border: '1px solid rgba(147, 51, 234, 0.3)',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
    transition: 'all 0.2s ease'
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch && localSearchQuery.trim()) {
      onSearch(localSearchQuery.trim());
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalSearchQuery(e.target.value);
  };

  return (
    <header style={headerStyles}>
      <div style={containerStyles}>
        {/* Search Bar */}
        {showSearch && (
          <div style={searchContainerStyles}>
            <form onSubmit={handleSearchSubmit}>
              <input
                type="text"
                placeholder="🔍 Search anime titles, genres..."
                value={localSearchQuery}
                onChange={handleSearchChange}
                style={searchInputStyles}
                onFocus={(e) => {
                  e.target.style.borderColor = 'rgba(147, 51, 234, 0.5)';
                  e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.08)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                  e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
                }}
              />
            </form>
          </div>
        )}

        {/* Auth Section */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {isLoaded && (
            <>
              {isSignedIn ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <UserButton 
                    appearance={{
                      elements: {
                        avatarBox: {
                          width: '32px',
                          height: '32px'
                        }
                      }
                    }}
                  />
                </div>
              ) : (
                <SignInButton mode="modal">
                  <button
                    style={authButtonStyles}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'rgba(147, 51, 234, 0.3)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'rgba(147, 51, 234, 0.2)';
                    }}
                  >
                    Sign In
                  </button>
                </SignInButton>
              )}
            </>
          )}
        </div>
      </div>
    </header>
  );
}