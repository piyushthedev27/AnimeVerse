import mongoose, { Document, Schema, Model } from 'mongoose';

// Interface for the Anime document
export interface IAnime extends Document {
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

// Anime schema definition with validation
const AnimeSchema = new Schema<IAnime>(
  {
    title: {
      type: String,
      required: [true, 'Anime title is required'],
      trim: true,
      minlength: [1, 'Title must be at least 1 character long'],
      maxlength: [200, 'Title cannot exceed 200 characters'],
      index: true, // Index for search performance
    },
    genre: {
      type: [String],
      required: [true, 'At least one genre is required'],
      validate: {
        validator: function(genres: string[]) {
          return genres.length > 0 && genres.length <= 10;
        },
        message: 'Anime must have between 1 and 10 genres'
      },
      index: true, // Index for filtering by genre
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters long'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [0, 'Rating cannot be less than 0'],
      max: [10, 'Rating cannot exceed 10'],
      validate: {
        validator: function(rating: number) {
          return Number.isFinite(rating) && rating >= 0 && rating <= 10;
        },
        message: 'Rating must be a number between 0 and 10'
      },
      index: true, // Index for sorting by rating
    },
    imageUrl: {
      type: String,
      required: [true, 'Image URL is required'],
      validate: {
        validator: function(url: string) {
          const urlPattern = /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i;
          return urlPattern.test(url);
        },
        message: 'Image URL must be a valid HTTP/HTTPS URL ending with an image extension'
      },
    },
    episodeCount: {
      type: Number,
      required: [true, 'Episode count is required'],
      min: [1, 'Episode count must be at least 1'],
      max: [10000, 'Episode count cannot exceed 10000'],
      validate: {
        validator: function(count: number) {
          return Number.isInteger(count) && count > 0;
        },
        message: 'Episode count must be a positive integer'
      },
    },
    status: {
      type: String,
      required: [true, 'Status is required'],
      enum: {
        values: ['ongoing', 'completed'],
        message: 'Status must be either "ongoing" or "completed"'
      },
      index: true, // Index for filtering by status
    },
    popularity: {
      type: Number,
      required: [true, 'Popularity score is required'],
      min: [0, 'Popularity cannot be negative'],
      default: 0,
      validate: {
        validator: function(popularity: number) {
          return Number.isFinite(popularity) && popularity >= 0;
        },
        message: 'Popularity must be a non-negative number'
      },
      index: true, // Index for sorting by popularity
    },
    airingDay: {
      type: String,
      required: false,
      enum: {
        values: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        message: 'Airing day must be a valid day of the week'
      },
      validate: {
        validator: function(this: IAnime, day: string) {
          // Only require airing day for ongoing anime
          if (this.status === 'ongoing' && !day) {
            return false;
          }
          return true;
        },
        message: 'Airing day is required for ongoing anime'
      },
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt
    collection: 'anime', // Explicit collection name
  }
);

// Compound indexes for common queries
AnimeSchema.index({ genre: 1, rating: -1 }); // Filter by genre, sort by rating
AnimeSchema.index({ status: 1, popularity: -1 }); // Filter by status, sort by popularity
AnimeSchema.index({ title: 'text', description: 'text' }); // Text search index

// Pre-save middleware to normalize data
AnimeSchema.pre('save', function(next) {
  // Normalize genres to lowercase for consistency
  if (this.genre) {
    this.genre = this.genre.map(g => g.toLowerCase().trim());
  }
  
  // Trim title and description
  if (this.title) {
    this.title = this.title.trim();
  }
  if (this.description) {
    this.description = this.description.trim();
  }
  
  next();
});

// Instance methods
AnimeSchema.methods.toJSON = function() {
  const anime = this.toObject();
  // Convert _id to string for frontend consistency
  anime.id = anime._id.toString();
  return anime;
};

// Static methods
AnimeSchema.statics.findByGenre = function(genre: string) {
  return this.find({ genre: { $in: [genre.toLowerCase()] } });
};

AnimeSchema.statics.findByStatus = function(status: 'ongoing' | 'completed') {
  return this.find({ status });
};

AnimeSchema.statics.findByRatingRange = function(minRating: number, maxRating: number = 10) {
  return this.find({ rating: { $gte: minRating, $lte: maxRating } });
};

AnimeSchema.statics.searchByTitle = function(searchTerm: string) {
  return this.find({
    $text: { $search: searchTerm }
  }).sort({ score: { $meta: 'textScore' } });
};

// Create and export the model
const Anime: Model<IAnime> = mongoose.models.Anime || mongoose.model<IAnime>('Anime', AnimeSchema);

export default Anime;