import { NextRequest } from 'next/server';
import connectDB from '@/lib/mongodb';
import Watchlist from '@/lib/models/Watchlist';
import Anime from '@/lib/models/Anime';
import { requireAuth, createAuthErrorResponse } from '@/lib/utils/auth';
import { isValidObjectId } from '@/lib/utils/validation';
import { ApiResponse, AddToWatchlistRequest, WatchlistResponse, WatchlistItemResponse } from '@/types';

/**
 * GET /api/watchlist - Fetch user's watchlist items
 * Query parameters:
 * - status: Filter by watchlist status (optional)
 * - populate: Whether to populate anime details (default: true)
 */
export async function GET(request: NextRequest) {
  try {
    // Require authentication
    const userId = await requireAuth();
    
    // Connect to database
    await connectDB();
    
    // Parse query parameters
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const populate = searchParams.get('populate') !== 'false';
    
    // Build query
    const query: Record<string, unknown> = { userId };
    
    if (status && ['plan-to-watch', 'watching', 'completed'].includes(status)) {
      query.status = status;
    }
    
    // Execute query
    let watchlistQuery = Watchlist.find(query).sort({ addedAt: -1 });
    
    if (populate) {
      watchlistQuery = watchlistQuery.populate('animeId');
    }
    
    const watchlistItems = await watchlistQuery.exec();
    
    // Get user statistics
    const statsAggregation = await Watchlist.aggregate([
      { $match: { userId } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          avgRating: { $avg: '$rating' }
        }
      }
    ]);
    
    // Format the stats for easier consumption
    const stats = {
      'plan-to-watch': 0,
      'watching': 0,
      'completed': 0,
      totalItems: 0,
      averageRating: 0
    };
    
    let totalRated = 0;
    let totalRatingSum = 0;
    
    statsAggregation.forEach(stat => {
      stats[stat._id as keyof typeof stats] = stat.count;
      stats.totalItems += stat.count;
      
      if (stat._id === 'completed' && stat.avgRating) {
        totalRated = stat.count;
        totalRatingSum = stat.avgRating * stat.count;
      }
    });
    
    if (totalRated > 0) {
      stats.averageRating = Math.round((totalRatingSum / totalRated) * 100) / 100;
    }
    
    const response: ApiResponse<WatchlistResponse> = {
      success: true,
      data: {
        items: watchlistItems.map(item => ({
          _id: (item._id as string).toString(),
          userId: item.userId,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          animeId: typeof item.animeId === 'object' ? item.animeId : (item.animeId as any).toString(),
          status: item.status,
          rating: item.rating,
          addedAt: item.addedAt.toISOString(),
          updatedAt: item.updatedAt.toISOString(),
        })),
        stats
      },
      timestamp: new Date().toISOString(),
    };
    
    return Response.json(response);
    
  } catch (error) {
    console.error('GET /api/watchlist error:', error);
    
    if (error instanceof Error && error.message === 'Authentication required') {
      return createAuthErrorResponse();
    }
    
    const errorResponse: ApiResponse<null> = {
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to fetch watchlist',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      timestamp: new Date().toISOString(),
    };
    
    return Response.json(errorResponse, { status: 500 });
  }
}

/**
 * POST /api/watchlist - Add anime to watchlist
 * Body: { animeId: string, status?: 'plan-to-watch' | 'watching' | 'completed' }
 */
export async function POST(request: NextRequest) {
  try {
    // Require authentication
    const userId = await requireAuth();
    
    // Parse request body
    const body: AddToWatchlistRequest = await request.json();
    
    // Validate request data
    if (!body.animeId) {
      const errorResponse: ApiResponse<null> = {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'animeId is required'
        },
        timestamp: new Date().toISOString(),
      };
      
      return Response.json(errorResponse, { status: 400 });
    }
    
    if (!isValidObjectId(body.animeId)) {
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
    
    if (body.status && !['plan-to-watch', 'watching', 'completed'].includes(body.status)) {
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
    
    // Connect to database
    await connectDB();
    
    // Verify anime exists
    const anime = await Anime.findById(body.animeId);
    if (!anime) {
      const errorResponse: ApiResponse<null> = {
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Anime not found'
        },
        timestamp: new Date().toISOString(),
      };
      
      return Response.json(errorResponse, { status: 404 });
    }
    
    // Check if already in watchlist
    const existingItem = await Watchlist.findOne({ userId, animeId: body.animeId });
    if (existingItem) {
      const errorResponse: ApiResponse<null> = {
        success: false,
        error: {
          code: 'CONFLICT',
          message: 'Anime is already in watchlist'
        },
        timestamp: new Date().toISOString(),
      };
      
      return Response.json(errorResponse, { status: 409 });
    }
    
    // Create watchlist item
    const watchlistItem = new Watchlist({
      userId,
      animeId: body.animeId,
      status: body.status || 'plan-to-watch'
    });
    
    await watchlistItem.save();
    
    // Populate anime details for response
    await watchlistItem.populate('animeId');
    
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
    
    return Response.json(response, { status: 201 });
    
  } catch (error) {
    console.error('POST /api/watchlist error:', error);
    
    if (error instanceof Error && error.message === 'Authentication required') {
      return createAuthErrorResponse();
    }
    
    const errorResponse: ApiResponse<null> = {
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to add anime to watchlist',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      timestamp: new Date().toISOString(),
    };
    
    return Response.json(errorResponse, { status: 500 });
  }
}