import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import connectDB from '../../../lib/mongodb';
import {
  generatePersonalizedRecommendations,
  getDefaultRecommendations
} from '../../../lib/utils/recommendations';
import { ApiResponse, Anime } from '../../../types';
import { IAnime } from '../../../lib/models/Anime';

export async function GET(request: NextRequest) {
  try {
    // Get authentication info
    const { userId } = await auth();

    // Connect to database
    await connectDB();

    // Parse query parameters
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '20');
    const minRating = parseFloat(searchParams.get('minRating') || '6.0');

    let recommendations: IAnime[];

    if (userId) {
      // Generate personalized recommendations for authenticated users
      try {
        recommendations = await generatePersonalizedRecommendations(userId, undefined, {
          limit,
          excludeWatched: true,
          minRating
        });

        // If no personalized recommendations found, fall back to default
        if (recommendations.length === 0) {
          recommendations = await getDefaultRecommendations(limit);
        }
      } catch (error) {
        console.error('Error generating personalized recommendations:', error);
        // Fallback to default recommendations
        recommendations = await getDefaultRecommendations(limit);
      }
    } else {
      // Return default recommendations for unauthenticated users
      recommendations = await getDefaultRecommendations(limit);
    }

    // Convert IAnime to Anime type for response
    const animeData: Anime[] = recommendations.map(anime => ({
      _id: String(anime._id),
      title: anime.title,
      genre: anime.genre,
      description: anime.description,
      rating: anime.rating,
      imageUrl: anime.imageUrl,
      episodeCount: anime.episodeCount,
      status: anime.status,
      popularity: anime.popularity,
      airingDay: anime.airingDay,
      createdAt: anime.createdAt,
      updatedAt: anime.updatedAt
    }));

    const response: ApiResponse<Anime[]> = {
      success: true,
      data: animeData,
      timestamp: new Date().toISOString()
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('Error in recommendations API:', error);

    const errorResponse: ApiResponse<null> = {
      success: false,
      error: {
        code: 'RECOMMENDATIONS_ERROR',
        message: 'Failed to fetch recommendations',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      timestamp: new Date().toISOString()
    };

    return NextResponse.json(errorResponse, { status: 500 });
  }
}