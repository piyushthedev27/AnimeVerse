import { NextRequest, NextResponse } from 'next/server';
import connectDB from '../../../../lib/mongodb';
import { getTrendingAnime, getFeaturedAnime } from '../../../../lib/utils/recommendations';
import { ApiResponse, Anime } from '../../../../types';
import { IAnime } from '../../../../lib/models/Anime';

export async function GET(request: NextRequest) {
  try {
    // Connect to database
    await connectDB();

    // Parse query parameters
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '20');
    const type = searchParams.get('type') || 'trending'; // 'trending' or 'featured'

    let animeList: IAnime[];

    if (type === 'featured') {
      animeList = await getFeaturedAnime(limit);
    } else {
      animeList = await getTrendingAnime(limit);
    }

    // Convert IAnime to Anime type for response
    const animeData: Anime[] = animeList.map(anime => ({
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

    const response: ApiResponse<{
      type: string;
      anime: Anime[];
      total: number;
    }> = {
      success: true,
      data: {
        type,
        anime: animeData,
        total: animeData.length
      },
      timestamp: new Date().toISOString()
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('Error in trending API:', error);
    
    const errorResponse: ApiResponse<null> = {
      success: false,
      error: {
        code: 'TRENDING_ERROR',
        message: 'Failed to fetch trending anime',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      timestamp: new Date().toISOString()
    };

    return NextResponse.json(errorResponse, { status: 500 });
  }
}