import { NextRequest } from 'next/server';
import { requireAuth, createAuthErrorResponse } from '@/lib/utils/auth';
import connectDB, { getConnectionStatus } from '@/lib/mongodb';
import { ApiResponse } from '@/types';

/**
 * Test endpoint to verify authentication and database connectivity
 * GET /api/auth/test
 */
export async function GET(_request: NextRequest) {
  try {
    // Test authentication
    const userId = await requireAuth();

    // Test database connection
    await connectDB();
    const dbStatus = getConnectionStatus();

    const response: ApiResponse<{
      userId: string;
      databaseStatus: string;
      message: string;
    }> = {
      success: true,
      data: {
        userId,
        databaseStatus: dbStatus,
        message: 'Authentication and database connection successful',
      },
      timestamp: new Date().toISOString(),
    };

    return Response.json(response);
  } catch (error) {
    // Handle authentication errors
    if (error instanceof Error && error.message === 'Authentication required') {
      return createAuthErrorResponse();
    }

    // Handle other errors
    console.error('Auth test error:', error);
    
    const errorResponse: ApiResponse<null> = {
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Internal server error during authentication test',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      timestamp: new Date().toISOString(),
    };

    return Response.json(errorResponse, { status: 500 });
  }
}