import mongoose, { Document, Schema, Model, Types } from 'mongoose';

// Interface for the Watchlist document
export interface IWatchlist extends Document {
  userId: string;
  animeId: Types.ObjectId;
  status: 'plan-to-watch' | 'watching' | 'completed';
  rating?: number;
  addedAt: Date;
  updatedAt: Date;
}

// Watchlist schema definition with validation
const WatchlistSchema = new Schema<IWatchlist>(
  {
    userId: {
      type: String,
      required: [true, 'User ID is required'],
      trim: true,
      validate: {
        validator: function(userId: string) {
          // Clerk user IDs are typically alphanumeric strings
          return /^[a-zA-Z0-9_-]+$/.test(userId);
        },
        message: 'User ID must be a valid Clerk user identifier'
      },
      index: true, // Index for user-specific queries
    },
    animeId: {
      type: Schema.Types.ObjectId,
      required: [true, 'Anime ID is required'],
      ref: 'Anime', // Reference to the Anime model
      validate: {
        validator: function(animeId: Types.ObjectId) {
          return Types.ObjectId.isValid(animeId);
        },
        message: 'Anime ID must be a valid ObjectId'
      },
      index: true, // Index for anime-specific queries
    },
    status: {
      type: String,
      required: [true, 'Watchlist status is required'],
      enum: {
        values: ['plan-to-watch', 'watching', 'completed'],
        message: 'Status must be "plan-to-watch", "watching", or "completed"'
      },
      default: 'plan-to-watch',
      index: true, // Index for filtering by status
    },
    rating: {
      type: Number,
      required: false,
      min: [1, 'Rating cannot be less than 1'],
      max: [10, 'Rating cannot exceed 10'],
      validate: {
        validator: function(rating: number) {
          if (rating === undefined || rating === null) return true;
          return Number.isInteger(rating) && rating >= 1 && rating <= 10;
        },
        message: 'Rating must be an integer between 1 and 10'
      },
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt
    collection: 'watchlist', // Explicit collection name
  }
);

// Compound indexes for common queries
WatchlistSchema.index({ userId: 1, status: 1 }); // User's items by status
WatchlistSchema.index({ userId: 1, animeId: 1 }, { unique: true }); // Prevent duplicates
WatchlistSchema.index({ userId: 1, addedAt: -1 }); // User's items by date added
WatchlistSchema.index({ animeId: 1, status: 1 }); // Anime popularity by status

// Pre-save middleware for validation
WatchlistSchema.pre('save', function(next) {
  // Only allow rating for completed items
  if (this.status !== 'completed' && this.rating) {
    this.rating = undefined;
  }
  
  next();
});

// Pre-update middleware for validation
WatchlistSchema.pre('findOneAndUpdate', function(next) {
  const update = this.getUpdate() as Record<string, unknown>;
  
  // If status is being changed to something other than completed, remove rating
  if (update.status && update.status !== 'completed') {
    update.rating = undefined;
  }
  
  next();
});

// Instance methods
WatchlistSchema.methods.toJSON = function() {
  const watchlistItem = this.toObject();
  // Convert _id to string for frontend consistency
  watchlistItem.id = watchlistItem._id.toString();
  return watchlistItem;
};

WatchlistSchema.methods.updateStatus = function(newStatus: 'plan-to-watch' | 'watching' | 'completed') {
  this.status = newStatus;
  this.updatedAt = new Date();
  
  // Clear rating if not completed
  if (newStatus !== 'completed') {
    this.rating = undefined;
  }
  
  return this.save();
};

WatchlistSchema.methods.setRating = function(rating: number) {
  if (this.status !== 'completed') {
    throw new Error('Can only rate completed anime');
  }
  
  if (!Number.isInteger(rating) || rating < 1 || rating > 10) {
    throw new Error('Rating must be an integer between 1 and 10');
  }
  
  this.rating = rating;
  this.updatedAt = new Date();
  
  return this.save();
};

// Static methods
WatchlistSchema.statics.findByUser = function(userId: string) {
  return this.find({ userId }).populate('animeId');
};

WatchlistSchema.statics.findByUserAndStatus = function(userId: string, status: 'plan-to-watch' | 'watching' | 'completed') {
  return this.find({ userId, status }).populate('animeId');
};

WatchlistSchema.statics.findByAnime = function(animeId: string | Types.ObjectId) {
  return this.find({ animeId });
};

WatchlistSchema.statics.getUserStats = async function(userId: string) {
  const stats = await this.aggregate([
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
  const formattedStats = {
    'plan-to-watch': 0,
    'watching': 0,
    'completed': 0,
    totalItems: 0,
    averageRating: 0
  };
  
  let totalRated = 0;
  let totalRatingSum = 0;
  
  stats.forEach(stat => {
    formattedStats[stat._id as keyof typeof formattedStats] = stat.count;
    formattedStats.totalItems += stat.count;
    
    if (stat._id === 'completed' && stat.avgRating) {
      totalRated = stat.count;
      totalRatingSum = stat.avgRating * stat.count;
    }
  });
  
  if (totalRated > 0) {
    formattedStats.averageRating = Math.round((totalRatingSum / totalRated) * 100) / 100;
  }
  
  return formattedStats;
};

WatchlistSchema.statics.isInWatchlist = async function(userId: string, animeId: string | Types.ObjectId) {
  const item = await this.findOne({ userId, animeId });
  return item ? item.status : null;
};

WatchlistSchema.statics.addToWatchlist = async function(
  userId: string, 
  animeId: string | Types.ObjectId, 
  status: 'plan-to-watch' | 'watching' | 'completed' = 'plan-to-watch'
) {
  // Check if already exists
  const existing = await this.findOne({ userId, animeId });
  if (existing) {
    throw new Error('Anime is already in watchlist');
  }
  
  const watchlistItem = new this({
    userId,
    animeId,
    status
  });
  
  return watchlistItem.save();
};

WatchlistSchema.statics.removeFromWatchlist = async function(userId: string, animeId: string | Types.ObjectId) {
  const result = await this.findOneAndDelete({ userId, animeId });
  if (!result) {
    throw new Error('Anime not found in watchlist');
  }
  return result;
};

// Create and export the model
const Watchlist: Model<IWatchlist> = mongoose.models.Watchlist || mongoose.model<IWatchlist>('Watchlist', WatchlistSchema);

export default Watchlist;