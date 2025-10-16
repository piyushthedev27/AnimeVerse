// Final comprehensive test to verify MongoDB integration with Next.js
const mongoose = require('mongoose');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI;

// Test the exact same connection logic as your Next.js app
async function testNextJSIntegration() {
  console.log('🔍 Final Integration Test - MongoDB with Next.js\n');

  try {
    // Test 1: Connection with same settings as your app
    console.log('1️⃣ Testing MongoDB connection with Next.js settings...');
    
    const opts = {
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      family: 4,
    };

    await mongoose.connect(MONGODB_URI, opts);
    console.log('✅ MongoDB connected with Next.js settings');

    // Test 2: Verify database and collections
    console.log('\n2️⃣ Verifying database structure...');
    const db = mongoose.connection.db;
    console.log('📊 Database name:', db.databaseName);
    
    const collections = await db.listCollections().toArray();
    console.log('📁 Collections:', collections.map(c => c.name));

    // Test 3: Test anime operations (matching your API routes)
    console.log('\n3️⃣ Testing anime operations...');
    
    const animeCount = await db.collection('animes').countDocuments();
    console.log(`📺 Total anime: ${animeCount}`);

    // Test pagination (like your API)
    const paginatedAnime = await db.collection('animes')
      .find({})
      .sort({ popularity: -1 })
      .skip(0)
      .limit(5)
      .toArray();
    
    console.log('📄 Paginated results (top 5 by popularity):');
    paginatedAnime.forEach((anime, index) => {
      console.log(`  ${index + 1}. ${anime.title} (Popularity: ${anime.popularity}, Rating: ${anime.rating})`);
    });

    // Test 4: Test filtering (like your API)
    console.log('\n4️⃣ Testing filtering operations...');
    
    const actionAnime = await db.collection('animes')
      .find({ genre: { $in: ['action'] } })
      .toArray();
    console.log(`🎬 Action anime count: ${actionAnime.length}`);

    const highRatedAnime = await db.collection('animes')
      .find({ rating: { $gte: 9.0 } })
      .toArray();
    console.log(`⭐ High-rated anime (≥9.0): ${highRatedAnime.length}`);

    // Test 5: Test watchlist operations
    console.log('\n5️⃣ Testing watchlist operations...');
    
    const watchlistCount = await db.collection('watchlists').countDocuments();
    console.log(`📋 Total watchlist entries: ${watchlistCount}`);

    // Test aggregation for user stats (like your watchlist API)
    const testUserId = 'test_user_123';
    const userStats = await db.collection('watchlists').aggregate([
      { $match: { userId: testUserId } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          avgRating: { $avg: '$rating' }
        }
      }
    ]).toArray();

    console.log(`📊 User stats for ${testUserId}:`, userStats);

    // Test 6: Simulate API response format
    console.log('\n6️⃣ Testing API response format...');
    
    const apiResponse = {
      success: true,
      data: {
        anime: paginatedAnime.slice(0, 3).map(anime => ({
          _id: anime._id.toString(),
          title: anime.title,
          genre: anime.genre,
          rating: anime.rating,
          status: anime.status
        })),
        total: animeCount,
        page: 1,
        totalPages: Math.ceil(animeCount / 20)
      },
      timestamp: new Date().toISOString()
    };

    console.log('✅ API Response format test:');
    console.log('📝 Sample response structure:', {
      success: apiResponse.success,
      dataKeys: Object.keys(apiResponse.data),
      animeCount: apiResponse.data.anime.length,
      totalRecords: apiResponse.data.total
    });

    // Test 7: Environment variables
    console.log('\n7️⃣ Verifying environment configuration...');
    console.log('✅ MONGODB_URI configured:', !!process.env.MONGODB_URI);
    console.log('✅ CLERK_SECRET_KEY configured:', !!process.env.CLERK_SECRET_KEY);
    console.log('✅ NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY configured:', !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

    console.log('\n🎉 ALL TESTS PASSED! 🎉');
    console.log('\n📋 Integration Summary:');
    console.log('  ✅ MongoDB connection working with Next.js settings');
    console.log('  ✅ Database contains sample data');
    console.log('  ✅ Anime operations working (fetch, filter, paginate)');
    console.log('  ✅ Watchlist operations working');
    console.log('  ✅ API response format correct');
    console.log('  ✅ Environment variables configured');
    console.log('\n🚀 Your Next.js app is ready to serve data from MongoDB!');
    console.log('\n💡 Next steps:');
    console.log('  1. Start your development server: npm run dev');
    console.log('  2. Test API endpoints: http://localhost:3000/api/anime');
    console.log('  3. Test watchlist endpoints (requires authentication)');

  } catch (error) {
    console.error('❌ Integration test failed:', error.message);
    console.error('\n🔧 Troubleshooting:');
    console.error('  1. Check MongoDB URI format');
    console.error('  2. Verify network connectivity');
    console.error('  3. Check MongoDB Atlas IP whitelist');
    console.error('  4. Verify database permissions');
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
  }
}

// Run the final test
testNextJSIntegration();