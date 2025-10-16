// Simple test script to verify API endpoints
const baseUrl = 'http://localhost:3000';

async function testAnimeAPI() {
  console.log('Testing Anime API endpoints...\n');

  try {
    // Test GET /api/anime
    console.log('1. Testing GET /api/anime');
    const response = await fetch(`${baseUrl}/api/anime`);
    const data = await response.json();
    
    console.log('Status:', response.status);
    console.log('Response:', JSON.stringify(data, null, 2));
    
    if (data.success) {
      console.log('✅ GET /api/anime - SUCCESS');
    } else {
      console.log('❌ GET /api/anime - FAILED');
    }

    // Test GET /api/anime with pagination
    console.log('\n2. Testing GET /api/anime with pagination');
    const paginatedResponse = await fetch(`${baseUrl}/api/anime?page=1&limit=5`);
    const paginatedData = await paginatedResponse.json();
    
    console.log('Status:', paginatedResponse.status);
    console.log('Response:', JSON.stringify(paginatedData, null, 2));
    
    if (paginatedData.success) {
      console.log('✅ GET /api/anime with pagination - SUCCESS');
    } else {
      console.log('❌ GET /api/anime with pagination - FAILED');
    }

    // Test GET /api/anime with filters
    console.log('\n3. Testing GET /api/anime with filters');
    const filteredResponse = await fetch(`${baseUrl}/api/anime?genre=action&minRating=8&sortBy=rating&sortOrder=desc`);
    const filteredData = await filteredResponse.json();
    
    console.log('Status:', filteredResponse.status);
    console.log('Response:', JSON.stringify(filteredData, null, 2));
    
    if (filteredData.success) {
      console.log('✅ GET /api/anime with filters - SUCCESS');
    } else {
      console.log('❌ GET /api/anime with filters - FAILED');
    }

    // Test GET /api/anime/[id] with invalid ID
    console.log('\n4. Testing GET /api/anime/[id] with invalid ID');
    const invalidIdResponse = await fetch(`${baseUrl}/api/anime/invalid-id`);
    const invalidIdData = await invalidIdResponse.json();
    
    console.log('Status:', invalidIdResponse.status);
    console.log('Response:', JSON.stringify(invalidIdData, null, 2));
    
    if (invalidIdResponse.status === 400 && !invalidIdData.success) {
      console.log('✅ GET /api/anime/[invalid-id] - SUCCESS (correctly rejected)');
    } else {
      console.log('❌ GET /api/anime/[invalid-id] - FAILED');
    }

    // Test GET /api/anime/[id] with valid but non-existent ID
    console.log('\n5. Testing GET /api/anime/[id] with non-existent ID');
    const nonExistentResponse = await fetch(`${baseUrl}/api/anime/507f1f77bcf86cd799439011`);
    const nonExistentData = await nonExistentResponse.json();
    
    console.log('Status:', nonExistentResponse.status);
    console.log('Response:', JSON.stringify(nonExistentData, null, 2));
    
    if (nonExistentResponse.status === 404 && !nonExistentData.success) {
      console.log('✅ GET /api/anime/[non-existent-id] - SUCCESS (correctly returned 404)');
    } else {
      console.log('❌ GET /api/anime/[non-existent-id] - FAILED');
    }

    console.log('\n📝 Note: POST, PUT, DELETE endpoints require authentication and cannot be tested without proper auth headers.');
    
  } catch (error) {
    console.error('❌ Test failed with error:', error.message);
  }
}

// Run the test
testAnimeAPI();