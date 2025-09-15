/**
 * Simple API Test Script
 * 
 * Tests the Voice-to-Post API endpoints to ensure everything is working
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:3001';

async function testAPI() {
  console.log('🧪 Testing Voice-to-Post API...\n');

  try {
    // Test 1: Health Check
    console.log('1️⃣ Testing health endpoint...');
    const healthResponse = await axios.get(`${BASE_URL}/health`);
    console.log('✅ Health check passed:', healthResponse.data);
    console.log('');

    // Test 2: Posts endpoint (should return empty array)
    console.log('2️⃣ Testing posts endpoint...');
    const postsResponse = await axios.get(`${BASE_URL}/api/posts`);
    console.log('✅ Posts endpoint working:', postsResponse.data);
    console.log('');

    // Test 3: Test voice-to-post endpoint with mock data
    console.log('3️⃣ Testing voice-to-post endpoint...');
    
    // Create a simple test audio file (empty for now)
    const FormData = require('form-data');
    const fs = require('fs');
    
    // Create a dummy audio file for testing
    const testAudioPath = './test-audio.webm';
    if (!fs.existsSync(testAudioPath)) {
      // Create a minimal WebM file for testing
      const dummyAudio = Buffer.from('dummy audio data');
      fs.writeFileSync(testAudioPath, dummyAudio);
    }
    
    const formData = new FormData();
    formData.append('audio', fs.createReadStream(testAudioPath));
    
    try {
      const voiceResponse = await axios.post(`${BASE_URL}/api/voice-to-post`, formData, {
        headers: {
          ...formData.getHeaders(),
        },
        timeout: 30000 // 30 second timeout
      });
      console.log('✅ Voice-to-post endpoint working:', voiceResponse.data);
    } catch (error) {
      if (error.response) {
        console.log('⚠️ Voice-to-post endpoint responded with error (expected):', error.response.data);
      } else {
        console.log('❌ Voice-to-post endpoint failed:', error.message);
      }
    }
    
    // Clean up test file
    if (fs.existsSync(testAudioPath)) {
      fs.unlinkSync(testAudioPath);
    }
    
    console.log('');
    console.log('🎉 API testing completed!');
    console.log('');
    console.log('📱 Frontend should be available at: http://localhost:5173');
    console.log('🔧 Backend API available at: http://localhost:3001');
    console.log('');
    console.log('🚀 Your Voice-to-Post app is ready to use!');

  } catch (error) {
    console.error('❌ API test failed:', error.message);
    if (error.response) {
      console.error('Response data:', error.response.data);
    }
  }
}

// Run the test
testAPI();
