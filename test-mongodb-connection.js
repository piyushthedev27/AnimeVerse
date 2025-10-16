// Test script to verify MongoDB connection and data fetching
const mongoose = require('mongoose');

// Load environment variables
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI;

console.log('🔍 Testing MongoDB Connection...\n');

if (!MONGODB_URI) {
  console.error('❌ MONGODB_URI environment variable is not set');
  process.exit(1);
}

console.log('📋 MongoDB URI (masked):', MONGODB_URI.replace(/\/\/.*@/, '//***:***@'));

async function testConnection() {
  try {
    console.log('🔄 Attempting to connect to MongoDB...');
    
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI, {
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      family: 4,
    });

    console.log('✅ MongoDB connected successfully!');
    console.log('📊 Connection details:');
    console.log('  - Database:', mongoose.connection.db.databaseName);
    console.log('  - Host:', mongoose.connection.host);
    console.log('  - Port:', mongoose.connection.port);
    console.log('  - Ready State:', mongoose.connection.readyState);

    // Test database operations
    console.log('\n🧪 Testing database operations...');

    // List collections
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('📁 Available collections:', collections.map(c => c.name));

    // Test if we can create a simple document
    const TestSchema = new mongoose.Schema({
      name: String,
      createdAt: { type: Date, default: Date.now }
    });
    
    const TestModel = mongoose.model('ConnectionTest', TestSchema);
    
    // Try to create a test document
    const testDoc = new TestModel({ name: 'Connection Test' });
    await testDoc.save();
    console.log('✅ Successfully created test document');

    // Try to find the test document
    const foundDoc = await TestModel.findOne({ name: 'Connection Test' });
    console.log('✅ Successfully retrieved test document:', foundDoc ? 'Found' : 'Not found');

    // Clean up test document
    await TestModel.deleteOne({ name: 'Connection Test' });
    console.log('✅ Successfully cleaned up test document');

    // Check if anime and watchlist collections exist and have data
    console.log('\n📊 Checking application collections...');
    
    try {
      const animeCount = await mongoose.connection.db.collection('animes').countDocuments();
      console.log('🎬 Anime collection: ' + animeCount + ' documents');
      
      if (animeCount > 0) {
        const sampleAnime = await mongoose.connection.db.collection('animes').findOne();
        console.log('📝 Sample anime document structure:', Object.keys(sampleAnime || {}));
      }
    } catch (error) {
      console.log('⚠️  Anime collection not found or empty');
    }

    try {
      const watchlistCount = await mongoose.connection.db.collection('watchlists').countDocuments();
      console.log('📋 Watchlist collection: ' + watchlistCount + ' documents');
      
      if (watchlistCount > 0) {
        const sampleWatchlist = await mongoose.connection.db.collection('watchlists').findOne();
        console.log('📝 Sample watchlist document structure:', Object.keys(sampleWatchlist || {}));
      }
    } catch (error) {
      console.log('⚠️  Watchlist collection not found or empty');
    }

    console.log('\n✅ MongoDB connection test completed successfully!');

  } catch (error) {
    console.error('❌ MongoDB connection test failed:');
    console.error('Error:', error.message);
    
    if (error.name === 'MongoServerSelectionError') {
      console.error('\n💡 Possible solutions:');
      console.error('  1. Check if MongoDB URI is correct');
      console.error('  2. Verify network connectivity');
      console.error('  3. Check if IP address is whitelisted in MongoDB Atlas');
      console.error('  4. Verify username and password');
    }
  } finally {
    // Close connection
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
}

// Run the test
testConnection();