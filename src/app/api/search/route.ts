import { NextRequest } from 'next/server';
import connectDB from '@/lib/mongodb';
import Anime from '@/lib/models/Anime';
import { ApiResponse, PaginatedResponse, Anime as AnimeType } from '@/types';
import { validatePaginationParams } from '@/lib/utils/validation';

/**
 * GET /api/search - Search anime with comprehensive filtering
 * Query parameters:
 * - q: Search query (required)
 * - page: Page number (optional, default: 1)
 * - limit: Items per page (optional, default: 20, max: 50)
 * - genres: Comma-separated list of genres (optional)
 * - minRating: Minimum rating filter (optional)
 * - status: Filter by status (optional: 'all', 'ongoing', 'completed')
 * - sortBy: Sort field (optional: 'rating', 'popularity', 'title')
 */
export async function GET(request: NextRequest) {
  try {
    // Connect to database
    await connectDB();
    
    // Parse query parameters
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');
    const genresParam = searchParams.get('genres');
    const minRating = searchParams.get('minRating');
    const status = searchParams.get('status');
    const sortBy = searchParams.get('sortBy') || 'rating';
    
    // Validate required search query
    if (!query || query.trim().length === 0) {
      const errorResponse: ApiResponse<null> = {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Search query (q) is required'
        },
        timestamp: new Date().toISOString(),
      };
      
      return Response.json(errorResponse, { status: 400 });
    }
    
    // Validate and parse pagination parameters
    const { page, limit } = validatePaginationParams(
      searchParams.get('page') || undefined,
      searchParams.get('limit') || undefined
    );
    
    // Build search filter
    const searchFilter: Record<string, unknown> = {
      $or: [
        { title: { $regex: query.trim(), $options: 'i' } },
        { description: { $regex: query.trim(), $options: 'i' } },
        { genre: { $in: [new RegExp(query.trim(), 'i')] } }
      ]
    };
    
    // Add genre filters
    if (genresParam) {
      const genres = genresParam.split(',').map(g => g.trim()).filter(g => g.length > 0);
      if (genres.length > 0) {
        searchFilter.genre = { $in: genres.map(g => new RegExp(g, 'i')) };
      }
    }
    
    // Add rating filter
    if (minRating) {
      const minRatingNum = parseFloat(minRating);
      if (!isNaN(minRatingNum) && minRatingNum >= 0 && minRatingNum <= 10) {
        searchFilter.rating = { $gte: minRatingNum };
      }
    }
    
    // Add status filter
    if (status && status !== 'all') {
      if (status === 'ongoing' || status === 'completed') {
        searchFilter.status = status;
      }
    }
    
    // Build sort options
    let sortOptions: Record<string, 1 | -1> = { popularity: -1, rating: -1 };
    
    switch (sortBy) {
      case 'rating':
        sortOptions = { rating: -1, popularity: -1 };
        break;
      case 'popularity':
        sortOptions = { popularity: -1, rating: -1 };
        break;
      case 'title':
        sortOptions = { title: 1 };
        break;
      default:
        sortOptions = { rating: -1, popularity: -1 };
    }
    
    // Calculate pagination
    const skip = (page - 1) * limit;
    
    // Execute search query with pagination
    const [anime, total] = await Promise.all([
      Anime.find(searchFilter)
        .sort(sortOptions)
        .skip(skip)
        .limit(limit)
        .lean(),
      Anime.countDocuments(searchFilter)
    ]);
    
    // Calculate pagination info
    const totalPages = Math.ceil(total / limit);
    
    // Format response
    const response: ApiResponse<PaginatedResponse<AnimeType>> = {
      success: true,
      data: {
        data: anime as unknown as AnimeType[],
        total,
        page,
        totalPages
      },
      timestamp: new Date().toISOString(),
    };
    
    return Response.json(response);
    
  } catch (error) {
    console.error('GET /api/search error:', error);
    
    const errorResponse: ApiResponse<null> = {
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to search anime',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      timestamp: new Date().toISOString(),
    };
    
    return Response.json(errorResponse, { status: 500 });
  }
}