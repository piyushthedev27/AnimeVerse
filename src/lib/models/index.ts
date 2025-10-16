// Export all models and their interfaces
export { default as Anime, type IAnime } from './Anime';
export { default as Watchlist, type IWatchlist } from './Watchlist';

// Re-export database utilities
export * from '../utils/database';