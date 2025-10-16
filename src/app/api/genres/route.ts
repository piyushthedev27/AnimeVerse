import { NextRequest } from 'next/server';
import connectDB from '@/lib/mongodb';
import Anime from '@/lib/models/Anime';
import { ApiResponse } from '@/types';

/**
 * GET /api/genres - Get all available genres from the database
 * Returns a list of unique genres with their count
 */
export async function GET(_request: NextRequest) {
  try {
    // Connect to database
    await connectDB();
    
    // Aggregate genres from all anime
    const genreAggregation = await Anime.aggregate([
      // Unwind the genre array to create separate documents for each genre
      { $unwind: '$genre' },
      // Group by genre and count occurrences
      {
        $group: {
          _id: '$genre',
          count: { $sum: 1 }
        }
      },
      // Sort by count (most popular first) then alphabetically
      {
        $sort: {
          count: -1,
          _id: 1
        }
      },
      // Format the output
      {
        $project: {
          _id: 0,
          name: '$_id',
          count: 1
        }
      }
    ]);
    
    // Extract just the genre names for simple array response
    const genreNames = genreAggregation.map(item => item.name);
    
    // Also provide detailed genre info with counts
    const genreDetails = genreAggregation;
    
    const response: ApiResponse<{
      genres: string[];
      details: Array<{ name: string; count: number }>;
      total: number;
    }> = {
      success: true,
      data: {
        genres: genreNames,
        details: genreDetails,
        total: genreNames.length
      },
      timestamp: new Date().toISOString(),
    };
    
    return Response.json(response);
    
  } catch (error) {
    console.error('GET /api/genres error:', error);
    
    const errorResponse: ApiResponse<null> = {
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to fetch genres',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      timestamp: new Date().toISOString(),
    };
    
    return Response.json(errorResponse, { status: 500 });
  }
}