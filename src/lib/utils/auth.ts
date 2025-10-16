import { auth } from '@clerk/nextjs/server';
import { ApiResponse } from '@/types';

/**
 * Utility function to get authenticated user from API routes
 * Returns the user ID if authenticated, otherwise returns null
 */
export async function getAuthenticatedUser() {
  try {
    const { userId } = await auth();
    return userId;
  } catch (error) {
    console.error('Authentication error:', error);
    return null;
  }
}

/**
 * Utility function to require authentication in API routes
 * Returns user ID if authenticated, throws error if not
 */
export async function requireAuth(): Promise<string> {
  const userId = await getAuthenticatedUser();
  
  if (!userId) {
    throw new Error('Authentication required');
  }
  
  return userId;
}

/**
 * Creates a standardized error response for authentication failures
 */
export function createAuthErrorResponse(): Response {
  const errorResponse: ApiResponse<null> = {
    success: false,
    error: {
      code: 'UNAUTHORIZED',
      message: 'Authentication required. Please sign in to access this resource.',
    },
    timestamp: new Date().toISOString(),
  };

  return Response.json(errorResponse, { status: 401 });
}

/**
 * Creates a standardized error response for forbidden access
 */
export function createForbiddenResponse(message = 'Access denied'): Response {
  const errorResponse: ApiResponse<null> = {
    success: false,
    error: {
      code: 'FORBIDDEN',
      message,
    },
    timestamp: new Date().toISOString(),
  };

  return Response.json(errorResponse, { status: 403 });
}

/**
 * Validates that the authenticated user matches the requested user ID
 * Used for user-specific resources like watchlists
 */
export async function validateUserAccess(requestedUserId: string): Promise<boolean> {
  const authenticatedUserId = await getAuthenticatedUser();
  
  if (!authenticatedUserId) {
    return false;
  }
  
  return authenticatedUserId === requestedUserId;
}