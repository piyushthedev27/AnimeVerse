import { NextRequest } from 'next/server';
import connectDB from '@/lib/mongodb';
import User from '@/lib/models/User';
import { requireAuth, createAuthErrorResponse } from '@/lib/utils/auth';
import { ApiResponse } from '@/types';

type UserResponseData = {
  preferences: {
    favoriteGenres: string[];
    preferredRating: number;
    watchingPreferences: {
      episodeLength: 'short' | 'medium' | 'long';
      status: 'ongoing' | 'completed' | 'both';
    };
  };
  profile: {
    firstName?: string;
    lastName?: string;
    username?: string;
    email: string;
    profileImage?: string;
  };
};

/**
 * GET /api/user/preferences - Get user preferences
 */
export async function GET() {
  try {
    // Require authentication
    const userId = await requireAuth();
    
    // Connect to database
    await connectDB();
    
    // Find user by Clerk ID
    const user = await User.findOne({ clerkId: userId });
    
    if (!user) {
      const errorResponse: ApiResponse<null> = {
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'User not found'
        },
        timestamp: new Date().toISOString(),
      };
      
      return Response.json(errorResponse, { status: 404 });
    }
    
    const response: ApiResponse<UserResponseData> = {
      success: true,
      data: {
        preferences: user.preferences,
        profile: {
          firstName: user.firstName,
          lastName: user.lastName,
          username: user.username,
          email: user.email,
          profileImage: user.profileImage
        }
      },
      timestamp: new Date().toISOString(),
    };
    
    return Response.json(response);
    
  } catch (error) {
    console.error('GET /api/user/preferences error:', error);
    
    if (error instanceof Error && error.message === 'Authentication required') {
      return createAuthErrorResponse();
    }
    
    const errorResponse: ApiResponse<null> = {
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to fetch user preferences',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      timestamp: new Date().toISOString(),
    };
    
    return Response.json(errorResponse, { status: 500 });
  }
}

/**
 * PUT /api/user/preferences - Update user preferences
 */
export async function PUT(request: NextRequest) {
  try {
    // Require authentication
    const userId = await requireAuth();
    
    // Parse request body
    const body = await request.json();
    
    // Validate request data
    if (!body.preferences && !body.profile) {
      const errorResponse: ApiResponse<null> = {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Either preferences or profile data is required'
        },
        timestamp: new Date().toISOString(),
      };
      
      return Response.json(errorResponse, { status: 400 });
    }
    
    // Connect to database
    await connectDB();
    
    // Build update object
    const updateData: Record<string, unknown> = {};
    
    if (body.preferences) {
      if (body.preferences.favoriteGenres) {
        updateData['preferences.favoriteGenres'] = body.preferences.favoriteGenres;
      }
      if (body.preferences.preferredRating !== undefined) {
        updateData['preferences.preferredRating'] = body.preferences.preferredRating;
      }
      if (body.preferences.watchingPreferences) {
        if (body.preferences.watchingPreferences.episodeLength) {
          updateData['preferences.watchingPreferences.episodeLength'] = body.preferences.watchingPreferences.episodeLength;
        }
        if (body.preferences.watchingPreferences.status) {
          updateData['preferences.watchingPreferences.status'] = body.preferences.watchingPreferences.status;
        }
      }
    }
    
    if (body.profile) {
      if (body.profile.firstName !== undefined) {
        updateData.firstName = body.profile.firstName;
      }
      if (body.profile.lastName !== undefined) {
        updateData.lastName = body.profile.lastName;
      }
      if (body.profile.username !== undefined) {
        updateData.username = body.profile.username;
      }
    }
    
    // Update user
    const user = await User.findOneAndUpdate(
      { clerkId: userId },
      updateData,
      { new: true, runValidators: true }
    );
    
    if (!user) {
      const errorResponse: ApiResponse<null> = {
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'User not found'
        },
        timestamp: new Date().toISOString(),
      };
      
      return Response.json(errorResponse, { status: 404 });
    }
    
    const response: ApiResponse<UserResponseData> = {
      success: true,
      data: {
        preferences: user.preferences,
        profile: {
          firstName: user.firstName,
          lastName: user.lastName,
          username: user.username,
          email: user.email,
          profileImage: user.profileImage
        }
      },
      timestamp: new Date().toISOString(),
    };
    
    return Response.json(response);
    
  } catch (error) {
    console.error('PUT /api/user/preferences error:', error);
    
    if (error instanceof Error && error.message === 'Authentication required') {
      return createAuthErrorResponse();
    }
    
    const errorResponse: ApiResponse<null> = {
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to update user preferences',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      timestamp: new Date().toISOString(),
    };
    
    return Response.json(errorResponse, { status: 500 });
  }
}