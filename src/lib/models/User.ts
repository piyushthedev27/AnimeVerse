import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  clerkId: string;
  email: string;
  firstName?: string;
  lastName?: string;
  username?: string;
  profileImage?: string;
  preferences: {
    favoriteGenres: string[];
    preferredRating: number;
    watchingPreferences: {
      episodeLength: 'short' | 'medium' | 'long';
      status: 'ongoing' | 'completed' | 'both';
    };
  };
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date;
}

const UserSchema: Schema = new Schema({
  clerkId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  firstName: {
    type: String,
    trim: true
  },
  lastName: {
    type: String,
    trim: true
  },
  username: {
    type: String,
    unique: true,
    sparse: true,
    trim: true
  },
  profileImage: {
    type: String
  },
  preferences: {
    favoriteGenres: {
      type: [String],
      default: []
    },
    preferredRating: {
      type: Number,
      default: 7.0,
      min: 0,
      max: 10
    },
    watchingPreferences: {
      episodeLength: {
        type: String,
        enum: ['short', 'medium', 'long'],
        default: 'medium'
      },
      status: {
        type: String,
        enum: ['ongoing', 'completed', 'both'],
        default: 'both'
      }
    }
  },
  lastLoginAt: {
    type: Date
  }
}, {
  timestamps: true,
  collection: 'users'
});

// Indexes for better performance
UserSchema.index({ clerkId: 1 });
UserSchema.index({ email: 1 });
UserSchema.index({ username: 1 });
UserSchema.index({ createdAt: -1 });

// Virtual for full name
UserSchema.virtual('fullName').get(function (this: IUser) {
  if (this.firstName && this.lastName) {
    return `${this.firstName} ${this.lastName}`;
  }
  return this.firstName || this.lastName || this.username || this.email;
});

// Ensure virtual fields are serialized
UserSchema.set('toJSON', {
  virtuals: true,
  transform: function (doc, ret) {
    delete (ret as any).__v;
    return ret;
  }
});

export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema);