import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import connectDB from '@/lib/mongodb';
import Anime from '@/lib/models/Anime';
import { ApiResponse, UpdateAnimeRequest } from '@/types';
import { isValidObjectId, validateUpdateAnimeRequest, sanitizeAnimeData } from '@/lib/utils/validation';

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

/**
 * GET /api/anime/[id] - Fetch individual anime details
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    await connectDB();

    const { id } = await params;

    // Validate ObjectId format
    if (!isValidObjectId(id)) {
      const response: ApiResponse<null> = {
        success: false,
        error: {
          code: 'INVALID_ID',
          message: 'Invalid anime ID format'
        },
        timestamp: new Date().toISOString()
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Find anime by ID
    const anime = await Anime.findById(id).lean();

    if (!anime) {
      const response: ApiResponse<null> = {
        success: false,
        error: {
          code: 'ANIME_NOT_FOUND',
          message: 'Anime not found'
        },
        timestamp: new Date().toISOString()
      };
      return NextResponse.json(response, { status: 404 });
    }

    const response: ApiResponse<typeof anime> = {
      success: true,
      data: anime,
      timestamp: new Date().toISOString()
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('Error fetching anime by ID:', error);
    
    const response: ApiResponse<null> = {
      success: false,
      error: {
        code: 'FETCH_ANIME_ERROR',
        message: 'Failed to fetch anime details',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      timestamp: new Date().toISOString()
    };

    return NextResponse.json(response, { status: 500 });
  }
}

/**
 * PUT /api/anime/[id] - Update anime details (authenticated users only)
 */
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    // Check authentication
    const { userId } = await auth();
    if (!userId) {
      const response: ApiResponse<null> = {
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentication required to update anime'
        },
        timestamp: new Date().toISOString()
      };
      return NextResponse.json(response, { status: 401 });
    }

    await connectDB();

    const { id } = await params;

    // Validate ObjectId format
    if (!isValidObjectId(id)) {
      const response: ApiResponse<null> = {
        success: false,
        error: {
          code: 'INVALID_ID',
          message: 'Invalid anime ID format'
        },
        timestamp: new Date().toISOString()
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Parse and validate request body
    const updateData: UpdateAnimeRequest = await request.json();
    
    const validation = validateUpdateAnimeRequest(updateData);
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

    // Sanitize update data
    const sanitizedData = sanitizeAnimeData(updateData) as UpdateAnimeRequest;
    delete sanitizedData._id; // Remove _id from update data if present

    // Check if anime exists
    const existingAnime = await Anime.findById(id);
    if (!existingAnime) {
      const response: ApiResponse<null> = {
        success: false,
        error: {
          code: 'ANIME_NOT_FOUND',
          message: 'Anime not found'
        },
        timestamp: new Date().toISOString()
      };
      return NextResponse.json(response, { status: 404 });
    }

    // Check for duplicate title if title is being updated
    if (sanitizedData.title && sanitizedData.title !== existingAnime.title) {
      const duplicateAnime = await Anime.findOne({ 
        title: { $regex: new RegExp(`^${sanitizedData.title}$`, 'i') },
        _id: { $ne: id }
      });
      
      if (duplicateAnime) {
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
    }

    // Update anime
    const updatedAnime = await Anime.findByIdAndUpdate(
      id,
      sanitizedData,
      { 
        new: true, 
        runValidators: true,
        lean: true
      }
    );

    const response: ApiResponse<typeof updatedAnime> = {
      success: true,
      data: updatedAnime,
      timestamp: new Date().toISOString()
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('Error updating anime:', error);
    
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
        code: 'UPDATE_ANIME_ERROR',
        message: 'Failed to update anime',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      timestamp: new Date().toISOString()
    };

    return NextResponse.json(response, { status: 500 });
  }
}

/**
 * DELETE /api/anime/[id] - Delete anime (authenticated users only)
 */
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    // Check authentication
    const { userId } = await auth();
    if (!userId) {
      const response: ApiResponse<null> = {
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentication required to delete anime'
        },
        timestamp: new Date().toISOString()
      };
      return NextResponse.json(response, { status: 401 });
    }

    await connectDB();

    const { id } = await params;

    // Validate ObjectId format
    if (!isValidObjectId(id)) {
      const response: ApiResponse<null> = {
        success: false,
        error: {
          code: 'INVALID_ID',
          message: 'Invalid anime ID format'
        },
        timestamp: new Date().toISOString()
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Find and delete anime
    const deletedAnime = await Anime.findByIdAndDelete(id).lean();

    if (!deletedAnime) {
      const response: ApiResponse<null> = {
        success: false,
        error: {
          code: 'ANIME_NOT_FOUND',
          message: 'Anime not found'
        },
        timestamp: new Date().toISOString()
      };
      return NextResponse.json(response, { status: 404 });
    }

    const response: ApiResponse<{ message: string; deletedAnime: typeof deletedAnime }> = {
      success: true,
      data: {
        message: 'Anime deleted successfully',
        deletedAnime
      },
      timestamp: new Date().toISOString()
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('Error deleting anime:', error);
    
    const response: ApiResponse<null> = {
      success: false,
      error: {
        code: 'DELETE_ANIME_ERROR',
        message: 'Failed to delete anime',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      timestamp: new Date().toISOString()
    };

    return NextResponse.json(response, { status: 500 });
  }
}