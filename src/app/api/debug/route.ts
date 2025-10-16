import { NextResponse } from 'next/server';
import connectDB from '../../../lib/mongodb';
import { getTrendingAnime, getDefaultRecommendations, getCurrentlyAiringAnime } from '../../../lib/utils/recommendations';

export async function GET() {
  try {
    await connectDB();
    
    // Test all data sources
    const trending = await getTrendingAnime(5);
    const recommendations = await getDefaultRecommendations(5);
    const currentlyAiring = await getCurrentlyAiringAnime();
    
    return NextResponse.json({
      success: true,
      data: {
        trending: {
          count: trending.length,
          sample: trending[0] ? {
            title: trending[0].title,
            rating: trending[0].rating,
            genre: trending[0].genre
          } : null
        },
        recommendations: {
          count: recommendations.length,
          sample: recommendations[0] ? {
            title: recommendations[0].title,
            rating: recommendations[0].rating,
            genre: recommendations[0].genre
          } : null
        },
        currentlyAiring: {
          totalDays: Object.keys(currentlyAiring).length,
          sunday: currentlyAiring.Sunday?.length || 0,
          saturday: currentlyAiring.Saturday?.length || 0
        }
      }
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}