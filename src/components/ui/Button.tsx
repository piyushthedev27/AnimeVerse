'use client';

import { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'accent' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  children: ReactNode;
}

export default function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  children,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  const baseClasses = 'inline-flex items-center justify-center font-medium rounded-xl transition-all duration-300 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 active:scale-95';

  const variantClasses = {
    primary: 'bg-gradient-to-r from-pink-500 to-purple-500 text-white hover:from-pink-600 hover:to-purple-600 shadow-lg hover:shadow-pink-500/25',
    secondary: 'bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-300 border border-purple-400/30 hover:from-purple-500/30 hover:to-pink-500/30 hover:border-purple-400/50 backdrop-blur-sm',
    accent: 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20 text-cyan-300 border border-cyan-400/30 hover:from-cyan-500/30 hover:to-blue-500/30 hover:border-cyan-400/50 backdrop-blur-sm',
    outline: 'bg-transparent text-white border border-gray-600/50 hover:bg-gray-700/30 hover:border-pink-400/50 backdrop-blur-sm',
    ghost: 'bg-transparent text-gray-300 hover:bg-gray-700/30 hover:text-pink-300',
    danger: 'bg-gradient-to-r from-red-500/20 to-pink-500/20 text-red-300 border border-red-400/30 hover:from-red-500/30 hover:to-pink-500/30 hover:border-red-400/50 backdrop-blur-sm'
  };

  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg'
  };

  const paddingStyles = {
    sm: { padding: '8px 16px', gap: '6px' },
    md: { padding: '12px 20px', gap: '8px' },
    lg: { padding: '16px 24px', gap: '10px' }
  };

  const combinedClasses = `${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`;

  return (
    <button
      className={combinedClasses}
      style={paddingStyles[size]}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <>
          <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
          Loading...
        </>
      ) : (
        <>
          {leftIcon && <span className="flex-shrink-0">{leftIcon}</span>}
          <span>{children}</span>
          {rightIcon && <span className="flex-shrink-0">{rightIcon}</span>}
        </>
      )}
    </button>
  );
}

// Specialized button variants
export function IconButton({
  icon,
  variant = 'ghost',
  size = 'md',
  className = '',
  ...props
}: Omit<ButtonProps, 'children'> & { icon: ReactNode }) {
  const sizeClasses = {
    sm: 'p-1.5',
    md: 'p-2',
    lg: 'p-3'
  };

  return (
    <Button
      variant={variant}
      size={size}
      className={`${sizeClasses[size]} ${className}`}
      {...props}
    >
      {icon}
    </Button>
  );
}

export function FloatingActionButton({
  icon,
  className = '',
  ...props
}: Omit<ButtonProps, 'children' | 'variant' | 'size'> & { icon: ReactNode }) {
  return (
    <button
      className={`fixed w-14 h-14 bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-full shadow-lg hover:shadow-xl hover:shadow-pink-500/25 transition-all duration-300 flex items-center justify-center focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed z-50 transform hover:scale-110 active:scale-95 backdrop-blur-sm ${className}`}
      style={{
        bottom: '24px',
        right: '24px'
      }}
      {...props}
    >
      {icon}
    </button>
  );
}