import { Types } from 'mongoose';
import Anime, { IAnime } from '../models/Anime';
import Watchlist from '../models/Watchlist';
import { UserPreferences } from '../../types';

export interface RecommendationScore {
  animeId: string;
  score: number;
  reasons: string[];
}

export interface RecommendationOptions {
  limit?: number;
  excludeWatched?: boolean;
  minRating?: number;
}

/**
 * Generate personalized recommendations for a user based on their watchlist and preferences
 */
export async function generatePersonalizedRecommendations(
  userId: string,
  preferences?: UserPreferences,
  options: RecommendationOptions = {}
): Promise<IAnime[]> {
  const { limit = 10, excludeWatched = true, minRating = 6.0 } = options;

  try {
    // Get user's watchlist to understand their preferences
    const userWatchlist = await Watchlist.find({ userId }).populate('animeId');
    
    // Extract genres and ratings from user's completed/watching anime
    const userGenres = new Map<string, number>();
    const userRatings: number[] = [];
    const watchedAnimeIds = new Set<string>();

    userWatchlist.forEach((item) => {
      // Check if animeId is populated (object) vs just ObjectId
      if (item.animeId && typeof item.animeId === 'object' && 'title' in item.animeId) {
        const anime = item.animeId as unknown as IAnime;
        watchedAnimeIds.add(String(anime._id));
        
        // Count genre preferences
        if (anime.genre && Array.isArray(anime.genre)) {
          anime.genre.forEach(genre => {
            userGenres.set(genre, (userGenres.get(genre) || 0) + 1);
          });
        }
        
        // Collect user ratings
        if (item.rating) {
          userRatings.push(item.rating);
        }
      }
    });

    // Calculate user's average rating preference
    const avgUserRating = userRatings.length > 0 
      ? userRatings.reduce((sum, rating) => sum + rating, 0) / userRatings.length 
      : 7.0;

    // Get top user genres (sorted by frequency)
    const topGenres = Array.from(userGenres.entries())
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([genre]) => genre);

    // Build query for potential recommendations
    const query: Record<string, unknown> = {
      rating: { $gte: Math.max(minRating, avgUserRating - 1.5) }
    };

    // Exclude watched anime if requested
    if (excludeWatched && watchedAnimeIds.size > 0) {
      query._id = { $nin: Array.from(watchedAnimeIds).map(id => new Types.ObjectId(id)) };
    }

    // Include user's preferred genres if available
    if (topGenres.length > 0) {
      query.genre = { $in: topGenres };
    }

    // Get candidate anime
    const candidates = await Anime.find(query).limit(limit * 3); // Get more candidates for scoring

    // Score each candidate
    const scoredCandidates = candidates.map(anime => {
      let score = 0;
      const reasons: string[] = [];

      // Base score from rating
      score += anime.rating * 10;

      // Genre matching bonus
      const genreMatches = anime.genre.filter(genre => topGenres.includes(genre)).length;
      if (genreMatches > 0) {
        score += genreMatches * 15;
        reasons.push(`Matches ${genreMatches} of your favorite genres`);
      }

      // Popularity bonus
      score += Math.log(anime.popularity + 1) * 5;

      // Status preference (from user preferences or inferred)
      const preferredStatus = preferences?.watchingPreferences?.status || 'both';
      if (preferredStatus === 'both' || anime.status === preferredStatus) {
        score += 5;
      }

      // Episode count preference
      const episodePreference = preferences?.watchingPreferences?.episodeLength;
      if (episodePreference) {
        if (episodePreference === 'short' && anime.episodeCount <= 12) {
          score += 10;
          reasons.push('Short series as preferred');
        } else if (episodePreference === 'medium' && anime.episodeCount > 12 && anime.episodeCount <= 26) {
          score += 10;
          reasons.push('Medium-length series as preferred');
        } else if (episodePreference === 'long' && anime.episodeCount > 26) {
          score += 10;
          reasons.push('Long series as preferred');
        }
      }

      // High rating bonus
      if (anime.rating >= 8.5) {
        score += 20;
        reasons.push('Highly rated anime');
      }

      return { anime, score, reasons };
    });

    // Sort by score and return top recommendations
    return scoredCandidates
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(item => item.anime);

  } catch (error) {
    console.error('Error generating personalized recommendations:', error);
    // Fallback to popular anime
    return await getTrendingAnime(limit);
  }
}

/**
 * Get trending anime based on popularity and recent ratings
 */
export async function getTrendingAnime(limit: number = 20): Promise<IAnime[]> {
  try {
    // Check if database is empty and seed if necessary
    const count = await Anime.countDocuments();
    if (count === 0) {
      console.log('Database is empty, attempting to seed...');
      try {
        const { seedDatabase } = await import('../seedData');
        await seedDatabase();
      } catch (seedError) {
        console.error('Failed to seed database:', seedError);
      }
    }

    // Get anime sorted by popularity and rating
    const trending = await Anime.find({
      rating: { $gte: 7.0 } // Only include well-rated anime
    })
    .sort({ 
      popularity: -1, 
      rating: -1,
      createdAt: -1 
    })
    .limit(limit);

    return trending;
  } catch (error) {
    console.error('Error fetching trending anime:', error);
    throw new Error('Failed to fetch trending anime');
  }
}

/**
 * Get currently airing anime organized by day of the week
 */
export async function getCurrentlyAiringAnime(): Promise<Record<string, IAnime[]>> {
  try {
    // Check if database is empty and seed if necessary
    const count = await Anime.countDocuments();
    if (count === 0) {
      console.log('Database is empty, attempting to seed...');
      try {
        const { seedDatabase } = await import('../seedData');
        await seedDatabase();
      } catch (seedError) {
        console.error('Failed to seed database:', seedError);
      }
    }

    const airingAnime = await Anime.find({
      status: 'ongoing',
      airingDay: { $exists: true, $ne: null }
    }).sort({ popularity: -1, rating: -1 });

    // Group by airing day
    const schedule: Record<string, IAnime[]> = {
      Monday: [],
      Tuesday: [],
      Wednesday: [],
      Thursday: [],
      Friday: [],
      Saturday: [],
      Sunday: []
    };

    airingAnime.forEach(anime => {
      if (anime.airingDay && schedule[anime.airingDay]) {
        schedule[anime.airingDay].push(anime);
      }
    });

    return schedule;
  } catch (error) {
    console.error('Error fetching currently airing anime:', error);
    throw new Error('Failed to fetch currently airing anime');
  }
}

/**
 * Get featured anime for the homepage
 */
export async function getFeaturedAnime(limit: number = 6): Promise<IAnime[]> {
  try {
    // Get a mix of highly rated and popular anime
    const featured = await Anime.find({
      $or: [
        { rating: { $gte: 9.0 } }, // Exceptional anime
        { popularity: { $gte: 1000 } } // Very popular anime
      ]
    })
    .sort({ rating: -1, popularity: -1 })
    .limit(limit);

    return featured;
  } catch (error) {
    console.error('Error fetching featured anime:', error);
    throw new Error('Failed to fetch featured anime');
  }
}

/**
 * Get anime recommendations based on a specific anime (similar anime)
 */
export async function getSimilarAnime(animeId: string, limit: number = 10): Promise<IAnime[]> {
  try {
    const sourceAnime = await Anime.findById(animeId);
    if (!sourceAnime) {
      throw new Error('Source anime not found');
    }

    // Find anime with similar genres
    const similar = await Anime.find({
      _id: { $ne: new Types.ObjectId(animeId) },
      genre: { $in: sourceAnime.genre },
      rating: { $gte: sourceAnime.rating - 1.5 }
    })
    .sort({ 
      rating: -1, 
      popularity: -1 
    })
    .limit(limit);

    return similar;
  } catch (error) {
    console.error('Error fetching similar anime:', error);
    throw new Error('Failed to fetch similar anime');
  }
}

/**
 * Get recommendations for new users (no watchlist data)
 */
export async function getDefaultRecommendations(limit: number = 20): Promise<IAnime[]> {
  try {
    // Check if database is empty and seed if necessary
    const count = await Anime.countDocuments();
    if (count === 0) {
      console.log('Database is empty, attempting to seed...');
      try {
        const { seedDatabase } = await import('../seedData');
        await seedDatabase();
      } catch (seedError) {
        console.error('Failed to seed database:', seedError);
      }
    }

    // Return a mix of popular and highly rated anime for new users
    const defaultRecs = await Anime.find({
      rating: { $gte: 7.0 } // Lowered threshold to ensure we get results
    })
    .sort({ 
      popularity: -1, 
      rating: -1 
    })
    .limit(limit);

    return defaultRecs;
  } catch (error) {
    console.error('Error fetching default recommendations:', error);
    throw new Error('Failed to fetch default recommendations');
  }
}