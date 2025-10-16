import { NextRequest } from 'next/server';
import connectDB from '@/lib/mongodb';
import Watchlist from '@/lib/models/Watchlist';
import { requireAuth, createAuthErrorResponse } from '@/lib/utils/auth';
import { isValidObjectId } from '@/lib/utils/validation';
import { ApiResponse, UpdateWatchlistRequest, WatchlistItemResponse } from '@/types';

interface RouteParams {
  params: Promise<{
    animeId: string;
  }>;
}

/**
 * PUT /api/watchlist/[animeId] - Update watchlist status and rating
 * Body: { status: 'plan-to-watch' | 'watching' | 'completed', rating?: number }
 */
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    // Require authentication
    const userId = await requireAuth();
    
    // Validate anime ID
    const { animeId } = await params;
    if (!isValidObjectId(animeId)) {
      const errorResponse: ApiResponse<null> = {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid anime ID format'
        },
        timestamp: new Date().toISOString(),
      };
      
      return Response.json(errorResponse, { status: 400 });
    }
    
    // Parse request body
    const body: UpdateWatchlistRequest = await request.json();
    
    // Validate request data
    if (!body.status) {
      const errorResponse: ApiResponse<null> = {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'status is required'
        },
        timestamp: new Date().toISOString(),
      };
      
      return Response.json(errorResponse, { status: 400 });
    }
    
    if (!['plan-to-watch', 'watching', 'completed'].includes(body.status)) {
      const errorResponse: ApiResponse<null> = {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Status must be "plan-to-watch", "watching", or "completed"'
        },
        timestamp: new Date().toISOString(),
      };
      
      return Response.json(errorResponse, { status: 400 });
    }
    
    // Validate rating if provided
    if (body.rating !== undefined) {
      if (body.status !== 'completed') {
        const errorResponse: ApiResponse<null> = {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Rating can only be set for completed anime'
          },
          timestamp: new Date().toISOString(),
        };
        
        return Response.json(errorResponse, { status: 400 });
      }
      
      if (!Number.isInteger(body.rating) || body.rating < 1 || body.rating > 10) {
        const errorResponse: ApiResponse<null> = {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Rating must be an integer between 1 and 10'
          },
          timestamp: new Date().toISOString(),
        };
        
        return Response.json(errorResponse, { status: 400 });
      }
    }
    
    // Connect to database
    await connectDB();
    
    // Find and update watchlist item
    const updateData: Record<string, unknown> = {
      status: body.status,
      updatedAt: new Date()
    };
    
    // Handle rating based on status
    if (body.status === 'completed' && body.rating !== undefined) {
      updateData.rating = body.rating;
    } else if (body.status !== 'completed') {
      // Clear rating if status is not completed
      updateData.rating = undefined;
    }
    
    const watchlistItem = await Watchlist.findOneAndUpdate(
      { userId, animeId },
      updateData,
      { new: true, runValidators: true }
    ).populate('animeId');
    
    if (!watchlistItem) {
      const errorResponse: ApiResponse<null> = {
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Anime not found in watchlist'
        },
        timestamp: new Date().toISOString(),
      };
      
      return Response.json(errorResponse, { status: 404 });
    }
    
    const response: ApiResponse<WatchlistItemResponse> = {
      success: true,
      data: {
        _id: (watchlistItem._id as string).toString(),
        userId: watchlistItem.userId,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        animeId: typeof watchlistItem.animeId === 'object' ? watchlistItem.animeId : (watchlistItem.animeId as any).toString(),
        status: watchlistItem.status,
        rating: watchlistItem.rating,
        addedAt: watchlistItem.addedAt.toISOString(),
        updatedAt: watchlistItem.updatedAt.toISOString(),
      },
      timestamp: new Date().toISOString(),
    };
    
    return Response.json(response);
    
  } catch (error) {
    console.error('PUT /api/watchlist/[animeId] error:', error);
    
    if (error instanceof Error && error.message === 'Authentication required') {
      return createAuthErrorResponse();
    }
    
    const errorResponse: ApiResponse<null> = {
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to update watchlist item',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      timestamp: new Date().toISOString(),
    };
    
    return Response.json(errorResponse, { status: 500 });
  }
}

/**
 * DELETE /api/watchlist/[animeId] - Remove anime from watchlist
 */
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    // Require authentication
    const userId = await requireAuth();
    
    // Validate anime ID
    const { animeId } = await params;
    if (!isValidObjectId(animeId)) {
      const errorResponse: ApiResponse<null> = {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid anime ID format'
        },
        timestamp: new Date().toISOString(),
      };
      
      return Response.json(errorResponse, { status: 400 });
    }
    
    // Connect to database
    await connectDB();
    
    // Find and delete watchlist item
    const watchlistItem = await Watchlist.findOneAndDelete({ userId, animeId });
    
    if (!watchlistItem) {
      const errorResponse: ApiResponse<null> = {
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Anime not found in watchlist'
        },
        timestamp: new Date().toISOString(),
      };
      
      return Response.json(errorResponse, { status: 404 });
    }
    
    const response: ApiResponse<{ message: string }> = {
      success: true,
      data: {
        message: 'Anime removed from watchlist successfully'
      },
      timestamp: new Date().toISOString(),
    };
    
    return Response.json(response);
    
  } catch (error) {
    console.error('DELETE /api/watchlist/[animeId] error:', error);
    
    if (error instanceof Error && error.message === 'Authentication required') {
      return createAuthErrorResponse();
    }
    
    const errorResponse: ApiResponse<null> = {
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to remove anime from watchlist',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      timestamp: new Date().toISOString(),
    };
    
    return Response.json(errorResponse, { status: 500 });
  }
}