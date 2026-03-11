const axios = require('axios');

async function testConnection() {
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';
  
  console.log('Testing connection to:', API_BASE_URL);
  
  try {
    const response = await axios.post(`${API_BASE_URL}/auth/register`, {
      fullName: 'Debug Test User',
      email: 'debugtest@example.com',
      password: 'DebugPass123',
      role: 'STUDENT',
    });
    
    console.log('✅ Success:', response.data);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.log('❌ Axios Error:');
      console.log('  Status:', error.response?.status);
      console.log('  Data:', error.response?.data);
      console.log('  Message:', error.message);
      if (error.code) console.log('  Code:', error.code);
    } else {
      console.log('❌ Error:', error.message);
    }
  }
}

testConnection();
