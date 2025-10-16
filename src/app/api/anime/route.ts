import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import connectDB from '@/lib/mongodb';
import Anime from '@/lib/models/Anime';
import { ApiResponse, PaginatedResponse, CreateAnimeRequest } from '@/types';
import { validateCreateAnimeRequest, sanitizeAnimeData, validatePaginationParams, validateSortParams } from '@/lib/utils/validation';

/**
 * GET /api/anime - Fetch all anime with pagination and filtering
 */
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    
    // Parse and validate query parameters
    const { page, limit } = validatePaginationParams(
      searchParams.get('page') || undefined,
      searchParams.get('limit') || undefined
    );
    const { sortBy, sortOrder } = validateSortParams(
      searchParams.get('sortBy') || undefined,
      searchParams.get('sortOrder') || undefined
    );
    
    const genre = searchParams.get('genre');
    const status = searchParams.get('status') as 'ongoing' | 'completed' | null;
    const minRating = parseFloat(searchParams.get('minRating') || '0');

    // Build query filter
    const filter: Record<string, unknown> = {};
    
    if (genre) {
      filter.genre = { $in: [genre.toLowerCase()] };
    }
    
    if (status && ['ongoing', 'completed'].includes(status)) {
      filter.status = status;
    }
    
    if (minRating > 0) {
      filter.rating = { $gte: minRating };
    }

    // Build sort object
    const sortOptions: Record<string, 1 | -1> = { [sortBy]: sortOrder };

    // Calculate skip value for pagination
    const skip = (page - 1) * limit;

    // Execute queries in parallel
    const [anime, total] = await Promise.all([
      Anime.find(filter)
        .sort(sortOptions)
        .skip(skip)
        .limit(limit)
        .lean(),
      Anime.countDocuments(filter)
    ]);

    // Calculate pagination info
    const totalPages = Math.ceil(total / limit);

    const response: ApiResponse<PaginatedResponse<typeof anime[0]>> = {
      success: true,
      data: {
        data: anime,
        total,
        page,
        totalPages
      },
      timestamp: new Date().toISOString()
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('Error fetching anime:', error);
    
    const response: ApiResponse<null> = {
      success: false,
      error: {
        code: 'FETCH_ANIME_ERROR',
        message: 'Failed to fetch anime data',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      timestamp: new Date().toISOString()
    };

    return NextResponse.json(response, { status: 500 });
  }
}

/**
 * POST /api/anime - Add new anime (authenticated users only)
 */
export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const { userId } = await auth();
    if (!userId) {
      const response: ApiResponse<null> = {
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentication required to add anime'
        },
        timestamp: new Date().toISOString()
      };
      return NextResponse.json(response, { status: 401 });
    }

    await connectDB();

    // Parse and validate request body
    const body: CreateAnimeRequest = await request.json();
    
    const validation = validateCreateAnimeRequest(body);
    if (!validation.isValid) {
      const response: ApiResponse<null> = {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid anime data provided',
          details: validation.errors
        },
        timestamp: new Date().toISOString()
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Check for duplicate title
    const existingAnime = await Anime.findOne({ 
      title: { $regex: new RegExp(`^${body.title}$`, 'i') } 
    });
    
    if (existingAnime) {
      const response: ApiResponse<null> = {
        success: false,
        error: {
          code: 'DUPLICATE_ANIME',
          message: 'An anime with this title already exists'
        },
        timestamp: new Date().toISOString()
      };
      return NextResponse.json(response, { status: 409 });
    }

    // Sanitize and create new anime
    const animeData = sanitizeAnimeData(body) as CreateAnimeRequest;

    const newAnime = new Anime(animeData);
    await newAnime.save();

    const response: ApiResponse<typeof newAnime> = {
      success: true,
      data: newAnime,
      timestamp: new Date().toISOString()
    };

    return NextResponse.json(response, { status: 201 });

  } catch (error) {
    console.error('Error creating anime:', error);
    
    // Handle validation errors
    if (error instanceof Error && error.name === 'ValidationError') {
      const response: ApiResponse<null> = {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid anime data provided',
          details: error.message
        },
        timestamp: new Date().toISOString()
      };
      return NextResponse.json(response, { status: 400 });
    }

    const response: ApiResponse<null> = {
      success: false,
      error: {
        code: 'CREATE_ANIME_ERROR',
        message: 'Failed to create anime',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      timestamp: new Date().toISOString()
    };

    return NextResponse.json(response, { status: 500 });
  }
}