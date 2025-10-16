import { NextRequest } from 'next/server';
import connectDB from '@/lib/mongodb';
import Anime from '@/lib/models/Anime';
import { ApiResponse, PaginatedResponse, Anime as AnimeType } from '@/types';
import { validatePaginationParams } from '@/lib/utils/validation';

/**
 * GET /api/anime/search - Search anime by title, description, or genre
 * Query parameters:
 * - q: Search query (required)
 * - page: Page number (optional, default: 1)
 * - limit: Items per page (optional, default: 20, max: 50)
 * - genre: Filter by genre (optional)
 * - minRating: Minimum rating filter (optional)
 */
export async function GET(request: NextRequest) {
  try {
    // Connect to database
    await connectDB();
    
    // Parse query parameters
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');
    const genre = searchParams.get('genre');
    const minRating = searchParams.get('minRating');
    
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
    
    // Add additional filters
    if (genre) {
      searchFilter.genre = { $in: [genre.toLowerCase()] };
    }
    
    if (minRating) {
      const minRatingNum = parseFloat(minRating);
      if (!isNaN(minRatingNum)) {
        searchFilter.rating = { $gte: minRatingNum };
      }
    }
    
    // Calculate pagination
    const skip = (page - 1) * limit;
    
    // Execute search query with pagination
    const [anime, total] = await Promise.all([
      Anime.find(searchFilter)
        .sort({ popularity: -1, rating: -1 })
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
    console.error('GET /api/anime/search error:', error);
    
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