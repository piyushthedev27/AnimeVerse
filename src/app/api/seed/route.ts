import { NextRequest, NextResponse } from 'next/server';
import { seedDatabase, getDatabaseStats } from '../../../lib/seedData';
import { ApiResponse } from '../../../types';

export async function POST(_request: NextRequest) {
  try {
    // Only allow seeding in development
    if (process.env.NODE_ENV === 'production') {
      return NextResponse.json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'Database seeding is not allowed in production'
        }
      }, { status: 403 });
    }

    await seedDatabase();
    const stats = await getDatabaseStats();

    const response: ApiResponse<typeof stats> = {
      success: true,
      data: stats,
      timestamp: new Date().toISOString()
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('Error in seed API:', error);

    const errorResponse: ApiResponse<null> = {
      success: false,
      error: {
        code: 'SEED_ERROR',
        message: 'Failed to seed database',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      timestamp: new Date().toISOString()
    };

    return NextResponse.json(errorResponse, { status: 500 });
  }
}

export async function GET(_request: NextRequest) {
  try {
    const stats = await getDatabaseStats();

    const response: ApiResponse<typeof stats> = {
      success: true,
      data: stats,
      timestamp: new Date().toISOString()
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('Error getting database stats:', error);

    const errorResponse: ApiResponse<null> = {
      success: false,
      error: {
        code: 'STATS_ERROR',
        message: 'Failed to get database statistics',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      timestamp: new Date().toISOString()
    };

    return NextResponse.json(errorResponse, { status: 500 });
  }
}