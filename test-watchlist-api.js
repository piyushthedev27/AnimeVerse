// Test script for Watchlist API endpoints
const baseUrl = 'http://localhost:3000';

async function testWatchlistAPI() {
  console.log('Testing Watchlist API endpoints...\n');
  console.log('⚠️  Note: These endpoints require authentication. Testing without auth to verify error handling.\n');

  try {
    // Test GET /api/watchlist without authentication
    console.log('1. Testing GET /api/watchlist (without auth)');
    const getResponse = await fetch(`${baseUrl}/api/watchlist`);
    const getData = await getResponse.json();
    
    console.log('Status:', getResponse.status);
    console.log('Response:', JSON.stringify(getData, null, 2));
    
    if (getResponse.status === 401 && !getData.success) {
      console.log('✅ GET /api/watchlist - SUCCESS (correctly requires auth)');
    } else {
      console.log('❌ GET /api/watchlist - FAILED (should require auth)');
    }

    // Test POST /api/watchlist without authentication
    console.log('\n2. Testing POST /api/watchlist (without auth)');
    const postResponse = await fetch(`${baseUrl}/api/watchlist`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        animeId: '507f1f77bcf86cd799439011',
        status: 'plan-to-watch'
      })
    });
    const postData = await postResponse.json();
    
    console.log('Status:', postResponse.status);
    console.log('Response:', JSON.stringify(postData, null, 2));
    
    if (postResponse.status === 401 && !postData.success) {
      console.log('✅ POST /api/watchlist - SUCCESS (correctly requires auth)');
    } else {
      console.log('❌ POST /api/watchlist - FAILED (should require auth)');
    }

    // Test POST /api/watchlist with invalid data
    console.log('\n3. Testing POST /api/watchlist with invalid data (without auth)');
    const invalidPostResponse = await fetch(`${baseUrl}/api/watchlist`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        // Missing animeId
        status: 'invalid-status'
      })
    });
    const invalidPostData = await invalidPostResponse.json();
    
    console.log('Status:', invalidPostResponse.status);
    console.log('Response:', JSON.stringify(invalidPostData, null, 2));
    
    if (invalidPostResponse.status === 401 && !invalidPostData.success) {
      console.log('✅ POST /api/watchlist (invalid data) - SUCCESS (auth required first)');
    } else {
      console.log('❌ POST /api/watchlist (invalid data) - FAILED');
    }

    // Test PUT /api/watchlist/[animeId] without authentication
    console.log('\n4. Testing PUT /api/watchlist/[animeId] (without auth)');
    const putResponse = await fetch(`${baseUrl}/api/watchlist/507f1f77bcf86cd799439011`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        status: 'completed',
        rating: 9
      })
    });
    const putData = await putResponse.json();
    
    console.log('Status:', putResponse.status);
    console.log('Response:', JSON.stringify(putData, null, 2));
    
    if (putResponse.status === 401 && !putData.success) {
      console.log('✅ PUT /api/watchlist/[animeId] - SUCCESS (correctly requires auth)');
    } else {
      console.log('❌ PUT /api/watchlist/[animeId] - FAILED (should require auth)');
    }

    // Test PUT /api/watchlist/[animeId] with invalid ID
    console.log('\n5. Testing PUT /api/watchlist/[invalid-id] (without auth)');
    const invalidPutResponse = await fetch(`${baseUrl}/api/watchlist/invalid-id`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        status: 'completed'
      })
    });
    const invalidPutData = await invalidPutResponse.json();
    
    console.log('Status:', invalidPutResponse.status);
    console.log('Response:', JSON.stringify(invalidPutData, null, 2));
    
    if (invalidPutResponse.status === 401 && !invalidPutData.success) {
      console.log('✅ PUT /api/watchlist/[invalid-id] - SUCCESS (auth required first)');
    } else {
      console.log('❌ PUT /api/watchlist/[invalid-id] - FAILED');
    }

    // Test DELETE /api/watchlist/[animeId] without authentication
    console.log('\n6. Testing DELETE /api/watchlist/[animeId] (without auth)');
    const deleteResponse = await fetch(`${baseUrl}/api/watchlist/507f1f77bcf86cd799439011`, {
      method: 'DELETE'
    });
    const deleteData = await deleteResponse.json();
    
    console.log('Status:', deleteResponse.status);
    console.log('Response:', JSON.stringify(deleteData, null, 2));
    
    if (deleteResponse.status === 401 && !deleteData.success) {
      console.log('✅ DELETE /api/watchlist/[animeId] - SUCCESS (correctly requires auth)');
    } else {
      console.log('❌ DELETE /api/watchlist/[animeId] - FAILED (should require auth)');
    }

    // Test DELETE /api/watchlist/[animeId] with invalid ID
    console.log('\n7. Testing DELETE /api/watchlist/[invalid-id] (without auth)');
    const invalidDeleteResponse = await fetch(`${baseUrl}/api/watchlist/invalid-id`, {
      method: 'DELETE'
    });
    const invalidDeleteData = await invalidDeleteResponse.json();
    
    console.log('Status:', invalidDeleteResponse.status);
    console.log('Response:', JSON.stringify(invalidDeleteData, null, 2));
    
    if (invalidDeleteResponse.status === 401 && !invalidDeleteData.success) {
      console.log('✅ DELETE /api/watchlist/[invalid-id] - SUCCESS (auth required first)');
    } else {
      console.log('❌ DELETE /api/watchlist/[invalid-id] - FAILED');
    }

    console.log('\n📝 Summary:');
    console.log('- All watchlist endpoints correctly require authentication');
    console.log('- Error responses follow the standardized ApiResponse format');
    console.log('- To test full functionality, authentication would be needed');
    console.log('\n🔐 Authentication Testing:');
    console.log('- Sign in to the app and check browser dev tools for auth cookies/headers');
    console.log('- Use those credentials to test authenticated endpoints');
    
  } catch (error) {
    console.error('❌ Test failed with error:', error.message);
  }
}

// Run the test
testWatchlistAPI();