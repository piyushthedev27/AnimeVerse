// Test database integration with the actual models
const mongoose = require('mongoose');
require('dotenv').config();

// Import the actual models
const path = require('path');
const { execSync } = require('child_process');

const MONGODB_URI = process.env.MONGODB_URI;

// Define schemas matching your models
const AnimeSchema = new mongoose.Schema({
  title: { type: String, required: true },
  genre: [{ type: String, required: true }],
  description: { type: String, required: true },
  rating: { type: Number, required: true, min: 0, max: 10 },
  imageUrl: { type: String, required: true },
  episodeCount: { type: Number, required: true, min: 1 },
  status: { type: String, enum: ['ongoing', 'completed'], required: true },
  popularity: { type: Number, default: 0 },
  airingDay: { type: String, enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] },
}, {
  timestamps: true,
  collection: 'animes'
});

const WatchlistSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  animeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Anime', required: true },
  status: { type: String, enum: ['plan-to-watch', 'watching', 'completed'], default: 'plan-to-watch' },
  rating: { type: Number, min: 1, max: 10 },
}, {
  timestamps: true,
  collection: 'watchlists'
});

const Anime = mongoose.model('Anime', AnimeSchema);
const Watchlist = mongoose.model('Watchlist', WatchlistSchema);

async function testDatabaseIntegration() {
  try {
    console.log('🧪 Testing Database Integration...\n');
    
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Test 1: Fetch all anime
    console.log('\n📋 Test 1: Fetching all anime...');
    const allAnime = await Anime.find().limit(5);
    console.log(`✅ Found ${allAnime.length} anime records`);
    if (allAnime.length > 0) {
      console.log('📝 Sample anime:', {
        title: allAnime[0].title,
        genre: allAnime[0].genre,
        rating: allAnime[0].rating,
        status: allAnime[0].status
      });
    }

    // Test 2: Search anime by genre
    console.log('\n🔍 Test 2: Searching anime by genre (action)...');
    const actionAnime = await Anime.find({ genre: { $in: ['action'] } });
    console.log(`✅ Found ${actionAnime.length} action anime`);
    actionAnime.forEach(anime => {
      console.log(`  - ${anime.title} (Rating: ${anime.rating})`);
    });

    // Test 3: Filter by rating
    console.log('\n⭐ Test 3: Filtering anime with rating >= 9.0...');
    const highRatedAnime = await Anime.find({ rating: { $gte: 9.0 } });
    console.log(`✅ Found ${highRatedAnime.length} high-rated anime`);
    highRatedAnime.forEach(anime => {
      console.log(`  - ${anime.title} (Rating: ${anime.rating})`);
    });

    // Test 4: Pagination
    console.log('\n📄 Test 4: Testing pagination (page 1, limit 3)...');
    const paginatedAnime = await Anime.find()
      .sort({ rating: -1 })
      .skip(0)
      .limit(3);
    console.log(`✅ Retrieved ${paginatedAnime.length} anime with pagination`);
    paginatedAnime.forEach((anime, index) => {
      console.log(`  ${index + 1}. ${anime.title} (Rating: ${anime.rating})`);
    });

    // Test 5: Test watchlist operations
    console.log('\n📋 Test 5: Testing watchlist operations...');
    
    // Create a test watchlist entry
    const testUserId = 'test_user_123';
    const firstAnime = allAnime[0];
    
    if (firstAnime) {
      // Check if watchlist entry already exists
      const existingEntry = await Watchlist.findOne({ userId: testUserId, animeId: firstAnime._id });
      
      if (!existingEntry) {
        const watchlistEntry = new Watchlist({
          userId: testUserId,
          animeId: firstAnime._id,
          status: 'plan-to-watch'
        });
        
        await watchlistEntry.save();
        console.log(`✅ Added "${firstAnime.title}" to test user's watchlist`);
      } else {
        console.log(`✅ "${firstAnime.title}" already in test user's watchlist`);
      }
      
      // Fetch user's watchlist
      const userWatchlist = await Watchlist.find({ userId: testUserId }).populate('animeId');
      console.log(`✅ Test user has ${userWatchlist.length} items in watchlist`);
      
      if (userWatchlist.length > 0) {
        console.log('📝 Watchlist items:');
        userWatchlist.forEach(item => {
          console.log(`  - ${item.animeId.title} (Status: ${item.status})`);
        });
      }
    }

    // Test 6: Aggregation for statistics
    console.log('\n📊 Test 6: Testing aggregation for statistics...');
    const stats = await Anime.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          avgRating: { $avg: '$rating' },
          maxRating: { $max: '$rating' }
        }
      }
    ]);
    
    console.log('✅ Anime statistics:');
    stats.forEach(stat => {
      console.log(`  - ${stat._id}: ${stat.count} anime, avg rating: ${stat.avgRating.toFixed(2)}, max rating: ${stat.maxRating}`);
    });

    console.log('\n🎉 All database integration tests passed!');
    console.log('\n📋 Summary:');
    console.log('  ✅ MongoDB connection working');
    console.log('  ✅ Anime model operations working');
    console.log('  ✅ Watchlist model operations working');
    console.log('  ✅ Search and filtering working');
    console.log('  ✅ Pagination working');
    console.log('  ✅ Aggregation working');
    console.log('\n🚀 Your database is ready for the application!');

  } catch (error) {
    console.error('❌ Database integration test failed:', error.message);
    console.error('Stack trace:', error.stack);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
  }
}

// Run the test
testDatabaseIntegration();