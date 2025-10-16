import { NextRequest, NextResponse } from 'next/server';
import connectDB from '../../../lib/mongodb';
import { getCurrentlyAiringAnime } from '../../../lib/utils/recommendations';
import { ApiResponse, Anime } from '../../../types';

export async function GET(request: NextRequest) {
  try {
    // Connect to database
    await connectDB();

    // Parse query parameters
    const { searchParams } = new URL(request.url);
    const day = searchParams.get('day'); // Optional: filter by specific day
    const format = searchParams.get('format') || 'schedule'; // 'schedule' or 'list'

    // Get currently airing anime organized by day
    const airingScheduleRaw = await getCurrentlyAiringAnime();
    
    // Convert IAnime to Anime type for response
    const airingSchedule: Record<string, Anime[]> = {};
    Object.entries(airingScheduleRaw).forEach(([day, animeList]) => {
      airingSchedule[day] = animeList.map(anime => ({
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
    });

    let responseData: {
      day?: string;
      anime?: Anime[];
      total?: number;
      schedule?: Record<string, Anime[]>;
      totalAiring?: number;
      daysWithAnime?: number;
    };

    if (day && airingSchedule[day]) {
      // Return anime for specific day
      responseData = {
        day,
        anime: airingSchedule[day],
        total: airingSchedule[day].length
      };
    } else if (format === 'list') {
      // Return flat list of all airing anime
      const allAiring = Object.values(airingSchedule).flat();
      responseData = {
        anime: allAiring,
        total: allAiring.length
      };
    } else {
      // Return full weekly schedule
      const totalCount = Object.values(airingSchedule).reduce(
        (sum, dayAnime) => sum + dayAnime.length, 
        0
      );

      responseData = {
        schedule: airingSchedule,
        totalAiring: totalCount,
        daysWithAnime: Object.keys(airingSchedule).filter(
          day => airingSchedule[day].length > 0
        ).length
      };
    }

    const response: ApiResponse<typeof responseData> = {
      success: true,
      data: responseData,
      timestamp: new Date().toISOString()
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('Error in currently-airing API:', error);
    
    const errorResponse: ApiResponse<null> = {
      success: false,
      error: {
        code: 'AIRING_ERROR',
        message: 'Failed to fetch currently airing anime',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      timestamp: new Date().toISOString()
    };

    return NextResponse.json(errorResponse, { status: 500 });
  }
}