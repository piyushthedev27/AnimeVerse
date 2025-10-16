'use client';

import { ClerkProvider as ClerkProviderBase } from '@clerk/nextjs';
import { ReactNode } from 'react';

interface ClerkProviderProps {
  children: ReactNode;
}

export default function ClerkProvider({ children }: ClerkProviderProps) {
  return (
    <ClerkProviderBase
      publishableKey={process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY!}
      appearance={{
        baseTheme: undefined,
        variables: {
          colorPrimary: '#FF4B91',
          colorBackground: '#0B0C10',
          colorInputBackground: '#1f2937',
          colorInputText: '#ffffff',
          colorText: '#ffffff',
          colorTextSecondary: '#9ca3af',
          colorDanger: '#ef4444',
          colorSuccess: '#10b981',
          colorWarning: '#f59e0b',
          borderRadius: '0.5rem',
        },
        elements: {
          formButtonPrimary: {
            backgroundColor: '#FF4B91',
            '&:hover': {
              backgroundColor: '#e63980',
            },
          },
          card: {
            backgroundColor: '#111827',
            border: '1px solid #374151',
          },
          headerTitle: {
            color: '#ffffff',
          },
          headerSubtitle: {
            color: '#9ca3af',
          },
          socialButtonsBlockButton: {
            backgroundColor: '#1f2937',
            border: '1px solid #374151',
            color: '#ffffff',
            '&:hover': {
              backgroundColor: '#374151',
            },
          },
          formFieldInput: {
            backgroundColor: '#1f2937',
            border: '1px solid #374151',
            color: '#ffffff',
            '&:focus': {
              borderColor: '#FF4B91',
              boxShadow: '0 0 0 1px #FF4B91',
            },
          },
          formFieldLabel: {
            color: '#ffffff',
          },
          identityPreviewText: {
            color: '#ffffff',
          },
          identityPreviewEditButton: {
            color: '#FF4B91',
          },
        },
      }}
    >
      {children}
    </ClerkProviderBase>
  );
}