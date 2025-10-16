import { Types } from 'mongoose';
import connectDB from '../mongodb';
import Anime, { IAnime } from '../models/Anime';
import Watchlist, { IWatchlist } from '../models/Watchlist';
import { ApiResponse } from '../../types';

// Generic error handler for database operations
export class DatabaseError extends Error {
  constructor(message: string, public code: string = 'DATABASE_ERROR') {
    super(message);
    this.name = 'DatabaseError';
  }
}

// Utility function to create API responses
export function createApiResponse<T>(
  success: boolean,
  data?: T,
  error?: { code: string; message: string; details?: unknown }
): ApiResponse<T> {
  return {
    success,
    data,
    error,
    timestamp: new Date().toISOString(),
  };
}

// Anime CRUD Operations
export class AnimeService {
  /**
   * Get all anime with optional pagination and filtering
   */
  static async getAll(options: {
    page?: number;
    limit?: number;
    genre?: string;
    status?: 'ongoing' | 'completed';
    minRating?: number;
    sortBy?: 'rating' | 'popularity' | 'title' | 'createdAt';
    sortOrder?: 'asc' | 'desc';
  } = {}): Promise<{ anime: IAnime[]; total: number; page: number; totalPages: number }> {
    await connectDB();

    const {
      page = 1,
      limit = 20,
      genre,
      status,
      minRating,
      sortBy = 'popularity',
      sortOrder = 'desc'
    } = options;

    // Build filter query
    const filter: Record<string, unknown> = {};
    if (genre) filter.genre = { $in: [genre.toLowerCase()] };
    if (status) filter.status = status;
    if (minRating) filter.rating = { $gte: minRating };

    // Build sort query
    const sort: Record<string, 1 | -1> = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    try {
      const skip = (page - 1) * limit;

      const [anime, total] = await Promise.all([
        Anime.find(filter)
          .sort(sort)
          .skip(skip)
          .limit(limit)
          .lean(),
        Anime.countDocuments(filter)
      ]);

      const totalPages = Math.ceil(total / limit);

      return {
        anime: anime as unknown as IAnime[],
        total,
        page,
        totalPages
      };
    } catch (error) {
      throw new DatabaseError(
        `Failed to fetch anime: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'FETCH_ANIME_ERROR'
      );
    }
  }

  /**
   * Get anime by ID
   */
  static async getById(id: string): Promise<IAnime | null> {
    await connectDB();

    if (!Types.ObjectId.isValid(id)) {
      throw new DatabaseError('Invalid anime ID format', 'INVALID_ID');
    }

    try {
      const anime = await Anime.findById(id).lean();
      return anime as unknown as IAnime | null;
    } catch (error) {
      throw new DatabaseError(
        `Failed to fetch anime by ID: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'FETCH_ANIME_BY_ID_ERROR'
      );
    }
  }

  /**
   * Create new anime
   */
  static async create(animeData: Partial<IAnime>): Promise<IAnime> {
    await connectDB();

    try {
      const anime = new Anime(animeData);
      const savedAnime = await anime.save();
      return savedAnime.toJSON() as unknown as IAnime;
    } catch (error) {
      if (error instanceof Error && error.name === 'ValidationError') {
        throw new DatabaseError(
          `Validation error: ${error.message}`,
          'VALIDATION_ERROR'
        );
      }
      throw new DatabaseError(
        `Failed to create anime: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'CREATE_ANIME_ERROR'
      );
    }
  }

  /**
   * Update anime by ID
   */
  static async update(id: string, updateData: Partial<IAnime>): Promise<IAnime | null> {
    await connectDB();

    if (!Types.ObjectId.isValid(id)) {
      throw new DatabaseError('Invalid anime ID format', 'INVALID_ID');
    }

    try {
      const updatedAnime = await Anime.findByIdAndUpdate(
        id,
        { ...updateData, updatedAt: new Date() },
        { new: true, runValidators: true }
      ).lean();

      return updatedAnime as unknown as IAnime | null;
    } catch (error) {
      if (error instanceof Error && error.name === 'ValidationError') {
        throw new DatabaseError(
          `Validation error: ${error.message}`,
          'VALIDATION_ERROR'
        );
      }
      throw new DatabaseError(
        `Failed to update anime: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'UPDATE_ANIME_ERROR'
      );
    }
  }

  /**
   * Delete anime by ID
   */
  static async delete(id: string): Promise<boolean> {
    await connectDB();

    if (!Types.ObjectId.isValid(id)) {
      throw new DatabaseError('Invalid anime ID format', 'INVALID_ID');
    }

    try {
      const result = await Anime.findByIdAndDelete(id);
      return result !== null;
    } catch (error) {
      throw new DatabaseError(
        `Failed to delete anime: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'DELETE_ANIME_ERROR'
      );
    }
  }

  /**
   * Search anime by title or description
   */
  static async search(query: string, options: {
    page?: number;
    limit?: number;
    genre?: string;
    minRating?: number;
  } = {}): Promise<{ anime: IAnime[]; total: number; page: number; totalPages: number }> {
    await connectDB();

    const { page = 1, limit = 20, genre, minRating } = options;

    // Build filter query
    const filter: Record<string, unknown> = {
      $text: { $search: query }
    };
    if (genre) filter.genre = { $in: [genre.toLowerCase()] };
    if (minRating) filter.rating = { $gte: minRating };

    try {
      const skip = (page - 1) * limit;

      const [anime, total] = await Promise.all([
        Anime.find(filter)
          .sort({ score: { $meta: 'textScore' } })
          .skip(skip)
          .limit(limit)
          .lean(),
        Anime.countDocuments(filter)
      ]);

      const totalPages = Math.ceil(total / limit);

      return {
        anime: anime as unknown as IAnime[],
        total,
        page,
        totalPages
      };
    } catch (error) {
      throw new DatabaseError(
        `Failed to search anime: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'SEARCH_ANIME_ERROR'
      );
    }
  }
}

// Watchlist CRUD Operations
export class WatchlistService {
  /**
   * Get user's watchlist with optional status filter
   */
  static async getUserWatchlist(
    userId: string,
    status?: 'plan-to-watch' | 'watching' | 'completed'
  ): Promise<IWatchlist[]> {
    await connectDB();

    try {
      const filter: Record<string, unknown> = { userId };
      if (status) filter.status = status;

      const watchlist = await Watchlist.find(filter)
        .populate('animeId')
        .sort({ addedAt: -1 })
        .lean();

      return watchlist as unknown as IWatchlist[];
    } catch (error) {
      throw new DatabaseError(
        `Failed to fetch watchlist: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'FETCH_WATCHLIST_ERROR'
      );
    }
  }

  /**
   * Add anime to user's watchlist
   */
  static async addToWatchlist(
    userId: string,
    animeId: string,
    status: 'plan-to-watch' | 'watching' | 'completed' = 'plan-to-watch'
  ): Promise<IWatchlist> {
    await connectDB();

    if (!Types.ObjectId.isValid(animeId)) {
      throw new DatabaseError('Invalid anime ID format', 'INVALID_ID');
    }

    try {
      // Check if anime exists
      const animeExists = await Anime.findById(animeId);
      if (!animeExists) {
        throw new DatabaseError('Anime not found', 'ANIME_NOT_FOUND');
      }

      // Check if already in watchlist
      const existing = await Watchlist.findOne({ userId, animeId });
      if (existing) {
        throw new DatabaseError('Anime is already in watchlist', 'ALREADY_IN_WATCHLIST');
      }

      const watchlistItem = new Watchlist({
        userId,
        animeId,
        status
      });

      const savedItem = await watchlistItem.save();
      return savedItem.toJSON() as unknown as IWatchlist;
    } catch (error) {
      if (error instanceof DatabaseError) {
        throw error;
      }
      throw new DatabaseError(
        `Failed to add to watchlist: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'ADD_TO_WATCHLIST_ERROR'
      );
    }
  }

  /**
   * Update watchlist item status
   */
  static async updateWatchlistStatus(
    userId: string,
    animeId: string,
    status: 'plan-to-watch' | 'watching' | 'completed',
    rating?: number
  ): Promise<IWatchlist | null> {
    await connectDB();

    if (!Types.ObjectId.isValid(animeId)) {
      throw new DatabaseError('Invalid anime ID format', 'INVALID_ID');
    }

    try {
      const updateData: Record<string, unknown> = { status, updatedAt: new Date() };

      // Only allow rating for completed items
      if (status === 'completed' && rating) {
        if (!Number.isInteger(rating) || rating < 1 || rating > 10) {
          throw new DatabaseError('Rating must be an integer between 1 and 10', 'INVALID_RATING');
        }
        updateData.rating = rating;
      } else {
        updateData.rating = undefined;
      }

      const updatedItem = await Watchlist.findOneAndUpdate(
        { userId, animeId },
        updateData,
        { new: true, runValidators: true }
      ).lean();

      return updatedItem as unknown as IWatchlist | null;
    } catch (error) {
      if (error instanceof DatabaseError) {
        throw error;
      }
      throw new DatabaseError(
        `Failed to update watchlist: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'UPDATE_WATCHLIST_ERROR'
      );
    }
  }

  /**
   * Remove anime from user's watchlist
   */
  static async removeFromWatchlist(userId: string, animeId: string): Promise<boolean> {
    await connectDB();

    if (!Types.ObjectId.isValid(animeId)) {
      throw new DatabaseError('Invalid anime ID format', 'INVALID_ID');
    }

    try {
      const result = await Watchlist.findOneAndDelete({ userId, animeId });
      return result !== null;
    } catch (error) {
      throw new DatabaseError(
        `Failed to remove from watchlist: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'REMOVE_FROM_WATCHLIST_ERROR'
      );
    }
  }

  /**
   * Get user's watchlist statistics
   */
  static async getUserStats(userId: string): Promise<{
    'plan-to-watch': number;
    'watching': number;
    'completed': number;
    totalItems: number;
    averageRating: number;
  }> {
    await connectDB();

    try {
      // Get user statistics using aggregation
      const statsAggregation = await Watchlist.aggregate([
        { $match: { userId } },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            avgRating: { $avg: '$rating' }
          }
        }
      ]);

      // Format the stats for easier consumption
      const stats = {
        'plan-to-watch': 0,
        'watching': 0,
        'completed': 0,
        totalItems: 0,
        averageRating: 0
      };

      let totalRated = 0;
      let totalRatingSum = 0;

      statsAggregation.forEach(stat => {
        stats[stat._id as keyof typeof stats] = stat.count;
        stats.totalItems += stat.count;

        if (stat._id === 'completed' && stat.avgRating) {
          totalRated = stat.count;
          totalRatingSum = stat.avgRating * stat.count;
        }
      });

      if (totalRated > 0) {
        stats.averageRating = Math.round((totalRatingSum / totalRated) * 100) / 100;
      }

      return stats;
    } catch (error) {
      throw new DatabaseError(
        `Failed to get user stats: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'GET_USER_STATS_ERROR'
      );
    }
  }

  /**
   * Check if anime is in user's watchlist
   */
  static async isInWatchlist(userId: string, animeId: string): Promise<string | null> {
    await connectDB();

    if (!Types.ObjectId.isValid(animeId)) {
      throw new DatabaseError('Invalid anime ID format', 'INVALID_ID');
    }

    try {
      const item = await Watchlist.findOne({ userId, animeId });
      return item ? item.status : null;
    } catch (error) {
      throw new DatabaseError(
        `Failed to check watchlist status: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'CHECK_WATCHLIST_ERROR'
      );
    }
  }
}

// Utility functions for common operations
export const DatabaseUtils = {
  /**
   * Validate ObjectId format
   */
  isValidObjectId: (id: string): boolean => {
    return Types.ObjectId.isValid(id);
  },

  /**
   * Convert string to ObjectId
   */
  toObjectId: (id: string): Types.ObjectId => {
    if (!Types.ObjectId.isValid(id)) {
      throw new DatabaseError('Invalid ObjectId format', 'INVALID_OBJECT_ID');
    }
    return new Types.ObjectId(id);
  },

  /**
   * Handle database errors and convert to API responses
   */
  handleError: (error: unknown): ApiResponse<null> => {
    if (error instanceof DatabaseError) {
      return createApiResponse(false, null, {
        code: error.code,
        message: error.message,
      });
    }

    console.error('Unexpected database error:', error);
    return createApiResponse(false, null, {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred',
    });
  },

  /**
   * Sanitize user input for database queries
   */
  sanitizeInput: (input: string): string => {
    return input.trim().replace(/[<>]/g, '');
  },
};