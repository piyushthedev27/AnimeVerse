import { Types } from 'mongoose';
import { CreateAnimeRequest, UpdateAnimeRequest } from '@/types';

/**
 * Validate MongoDB ObjectId format
 */
export function isValidObjectId(id: string): boolean {
  return Types.ObjectId.isValid(id);
}

/**
 * Validate anime creation data
 */
export function validateCreateAnimeRequest(data: unknown): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  // Type guard
  if (!data || typeof data !== 'object') {
    errors.push('Invalid data format');
    return { isValid: false, errors };
  }

  const animeData = data as Record<string, unknown>;

  // Required fields
  const requiredFields = ['title', 'genre', 'description', 'rating', 'imageUrl', 'episodeCount', 'status'];

  for (const field of requiredFields) {
    if (!animeData[field]) {
      errors.push(`${field} is required`);
    }
  }

  // Type validations
  if (animeData.title && typeof animeData.title !== 'string') {
    errors.push('title must be a string');
  }

  if (animeData.genre && (!Array.isArray(animeData.genre) || animeData.genre.length === 0)) {
    errors.push('genre must be a non-empty array');
  }

  if (animeData.description && typeof animeData.description !== 'string') {
    errors.push('description must be a string');
  }

  if (animeData.rating && (typeof animeData.rating !== 'number' || animeData.rating < 0 || animeData.rating > 10)) {
    errors.push('rating must be a number between 0 and 10');
  }

  if (animeData.imageUrl && typeof animeData.imageUrl !== 'string') {
    errors.push('imageUrl must be a string');
  }

  if (animeData.episodeCount && (typeof animeData.episodeCount !== 'number' || !Number.isInteger(animeData.episodeCount) || animeData.episodeCount < 1)) {
    errors.push('episodeCount must be a positive integer');
  }

  if (animeData.status && !['ongoing', 'completed'].includes(animeData.status as string)) {
    errors.push('status must be either "ongoing" or "completed"');
  }

  if (animeData.popularity !== undefined && (typeof animeData.popularity !== 'number' || animeData.popularity < 0)) {
    errors.push('popularity must be a non-negative number');
  }

  if (animeData.airingDay && !['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].includes(animeData.airingDay as string)) {
    errors.push('airingDay must be a valid day of the week');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Validate anime update data
 */
export function validateUpdateAnimeRequest(data: unknown): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  // Type guard
  if (!data || typeof data !== 'object') {
    errors.push('Invalid data format');
    return { isValid: false, errors };
  }

  const animeData = data as Record<string, unknown>;

  // Optional field validations (only validate if present)
  if (animeData.title !== undefined && typeof animeData.title !== 'string') {
    errors.push('title must be a string');
  }

  if (animeData.genre !== undefined && (!Array.isArray(animeData.genre) || animeData.genre.length === 0)) {
    errors.push('genre must be a non-empty array');
  }

  if (animeData.description !== undefined && typeof animeData.description !== 'string') {
    errors.push('description must be a string');
  }

  if (animeData.rating !== undefined && (typeof animeData.rating !== 'number' || animeData.rating < 0 || animeData.rating > 10)) {
    errors.push('rating must be a number between 0 and 10');
  }

  if (animeData.imageUrl !== undefined && typeof animeData.imageUrl !== 'string') {
    errors.push('imageUrl must be a string');
  }

  if (animeData.episodeCount !== undefined && (typeof animeData.episodeCount !== 'number' || !Number.isInteger(animeData.episodeCount) || animeData.episodeCount < 1)) {
    errors.push('episodeCount must be a positive integer');
  }

  if (animeData.status !== undefined && !['ongoing', 'completed'].includes(animeData.status as string)) {
    errors.push('status must be either "ongoing" or "completed"');
  }

  if (animeData.popularity !== undefined && (typeof animeData.popularity !== 'number' || animeData.popularity < 0)) {
    errors.push('popularity must be a non-negative number');
  }

  if (animeData.airingDay !== undefined && !['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].includes(animeData.airingDay as string)) {
    errors.push('airingDay must be a valid day of the week');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Sanitize and normalize anime data
 */
export function sanitizeAnimeData(data: CreateAnimeRequest | UpdateAnimeRequest): CreateAnimeRequest | UpdateAnimeRequest {
  const sanitized = { ...data };

  // Trim string fields
  if (sanitized.title) {
    sanitized.title = sanitized.title.trim();
  }

  if (sanitized.description) {
    sanitized.description = sanitized.description.trim();
  }

  // Normalize genres
  if (sanitized.genre) {
    sanitized.genre = sanitized.genre.map(g => g.toLowerCase().trim());
  }

  // Ensure popularity is set
  if (sanitized.popularity === undefined) {
    sanitized.popularity = 0;
  }

  return sanitized;
}

/**
 * Validate pagination parameters
 */
export function validatePaginationParams(page?: string, limit?: string): { page: number; limit: number } {
  const parsedPage = Math.max(1, parseInt(page || '1'));
  const parsedLimit = Math.min(50, Math.max(1, parseInt(limit || '20')));

  return {
    page: parsedPage,
    limit: parsedLimit
  };
}

/**
 * Validate sort parameters
 */
export function validateSortParams(sortBy?: string, sortOrder?: string): { sortBy: string; sortOrder: 1 | -1 } {
  const validSortFields = ['rating', 'popularity', 'title', 'createdAt'];
  const validatedSortBy = validSortFields.includes(sortBy || '') ? sortBy! : 'popularity';
  const validatedSortOrder = sortOrder === 'asc' ? 1 : -1;

  return {
    sortBy: validatedSortBy,
    sortOrder: validatedSortOrder
  };
}

/**
 * Validate watchlist status
 */
export function isValidWatchlistStatus(status: string): status is 'plan-to-watch' | 'watching' | 'completed' {
  return ['plan-to-watch', 'watching', 'completed'].includes(status);
}

/**
 * Validate watchlist rating
 */
export function isValidRating(rating: number): boolean {
  return Number.isInteger(rating) && rating >= 1 && rating <= 10;
}

/**
 * Validate add to watchlist request
 */
export function validateAddToWatchlistRequest(data: unknown): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!data || typeof data !== 'object') {
    errors.push('Invalid data format');
    return { isValid: false, errors };
  }

  const requestData = data as Record<string, unknown>;

  // Required fields
  if (!requestData.animeId) {
    errors.push('animeId is required');
  } else if (typeof requestData.animeId !== 'string' || !isValidObjectId(requestData.animeId)) {
    errors.push('animeId must be a valid ObjectId');
  }

  // Optional status validation
  if (requestData.status !== undefined) {
    if (typeof requestData.status !== 'string' || !isValidWatchlistStatus(requestData.status)) {
      errors.push('status must be "plan-to-watch", "watching", or "completed"');
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Validate update watchlist request
 */
export function validateUpdateWatchlistRequest(data: unknown): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!data || typeof data !== 'object') {
    errors.push('Invalid data format');
    return { isValid: false, errors };
  }

  const requestData = data as Record<string, unknown>;

  // Required status field
  if (!requestData.status) {
    errors.push('status is required');
  } else if (typeof requestData.status !== 'string' || !isValidWatchlistStatus(requestData.status)) {
    errors.push('status must be "plan-to-watch", "watching", or "completed"');
  }

  // Optional rating validation
  if (requestData.rating !== undefined) {
    if (typeof requestData.rating !== 'number' || !isValidRating(requestData.rating)) {
      errors.push('rating must be an integer between 1 and 10');
    }

    // Rating can only be set for completed anime
    if (requestData.status !== 'completed') {
      errors.push('rating can only be set for completed anime');
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}