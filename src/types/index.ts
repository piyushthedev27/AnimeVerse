// Core data types for the anime recommendation system
import { User } from '@clerk/nextjs/server';
import { Types } from 'mongoose';

// Database model interfaces (matching Mongoose schemas)
export interface Anime {
  _id: string;
  title: string;
  genre: string[];
  description: string;
  rating: number;
  imageUrl: string;
  episodeCount: number;
  status: 'ongoing' | 'completed';
  popularity: number;
  airingDay?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface WatchlistItem {
  _id: string;
  userId: string;
  animeId: string | Types.ObjectId;
  status: 'plan-to-watch' | 'watching' | 'completed';
  rating?: number;
  addedAt: Date;
  updatedAt: Date;
}

// API request/response types
export interface CreateAnimeRequest {
  title: string;
  genre: string[];
  description: string;
  rating: number;
  imageUrl: string;
  episodeCount: number;
  status: 'ongoing' | 'completed';
  popularity?: number;
  airingDay?: string;
}

export interface UpdateAnimeRequest extends Partial<CreateAnimeRequest> {
  _id?: string;
}

export interface AddToWatchlistRequest {
  animeId: string;
  status?: 'plan-to-watch' | 'watching' | 'completed';
}

export interface UpdateWatchlistRequest {
  status: 'plan-to-watch' | 'watching' | 'completed';
  rating?: number;
}

// Pagination and query types
export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface AnimeQueryParams extends PaginationParams {
  genre?: string;
  status?: 'ongoing' | 'completed';
  minRating?: number;
  sortBy?: 'rating' | 'popularity' | 'title' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

export interface SearchParams extends PaginationParams {
  q: string;
  genre?: string;
  minRating?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  totalPages: number;
}

// User statistics
export interface UserWatchlistStats {
  'plan-to-watch': number;
  'watching': number;
  'completed': number;
  totalItems: number;
  averageRating: number;
}

// API Response types for watchlist
export interface WatchlistItemResponse {
  _id: string;
  userId: string;
  animeId: string | Anime;
  status: 'plan-to-watch' | 'watching' | 'completed';
  rating?: number;
  addedAt: string;
  updatedAt: string;
}

export interface WatchlistResponse {
  items: WatchlistItemResponse[];
  stats: UserWatchlistStats;
}

export interface WatchlistItemWithAnime {
  _id: string;
  userId: string;
  animeId: Anime;
  status: 'plan-to-watch' | 'watching' | 'completed';
  rating?: number;
  addedAt: string;
  updatedAt: string;
}

export interface WatchlistData {
  items: WatchlistItemWithAnime[];
  stats: UserWatchlistStats;
}

export interface UserPreferences {
  favoriteGenres: string[];
  preferredRating: number;
  watchingPreferences: {
    episodeLength: 'short' | 'medium' | 'long';
    status: 'ongoing' | 'completed' | 'both';
  };
}

export interface SearchFilters {
  genres: string[];
  minRating: number;
  status: 'all' | 'ongoing' | 'completed';
  sortBy: 'rating' | 'popularity' | 'title';
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
  timestamp: string;
}

// Component prop types
export interface AnimeCardProps {
  anime: Anime;
  onAddToWatchlist?: (animeId: string) => Promise<boolean> | Promise<void> | void;
  onRemoveFromWatchlist?: (animeId: string) => Promise<boolean> | Promise<void> | void;
  onUpdateRating?: (animeId: string, rating: number) => Promise<boolean> | Promise<void> | void;
  isInWatchlist?: boolean;
  watchlistStatus?: 'plan-to-watch' | 'watching' | 'completed';
  userRating?: number;
}

export interface SearchBarProps {
  onSearch: (query: string, filters: SearchFilters) => void;
  placeholder?: string;
  initialFilters?: SearchFilters;
}

export interface SectionProps {
  title: string;
  anime: Anime[];
  loading?: boolean;
  error?: string;
}

// Authentication types
export interface AuthenticatedUser extends User {
  preferences?: UserPreferences;
}

export interface AuthContextType {
  user: AuthenticatedUser | null;
  isLoaded: boolean;
  isSignedIn: boolean;
}