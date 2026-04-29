// Import NIBSS API client and token management functions
const { nibssAxios, setToken } = require('../config/env');
// Import User model for database operations
const User = require('../models/user.model');

// Onboard a new fintech/bank with NIBSS and save to local database
const onboard = async (name, email) => {
  // Call NIBSS API to register the fintech
  const response = await nibssAxios.post('/api/fintech/onboard', { name, email });  
  
  console.log('NIBSS onboard response:', JSON.stringify(response.data).substring(0, 300));  
  
  // If NIBSS returns an API key, save the user to local MongoDB
  if (response.data.apiKey) {
    try {
      const result = await User.findOneAndUpdate(
        { email }, // Find by email
        {
          email, // Include email (required field)
          apiKey: response.data.apiKey,
          apiSecret: response.data.apiSecret,
          name: response.data.name || name,
          bankCode: response.data.bankCode,
          bankName: response.data.bankName,
        },
        { upsert: true, new: true } // Create if not exists, return updated doc
      );
      console.log('User saved to MongoDB:', result ? 'SUCCESS' : 'FAILED');
    } catch (err) {
      console.error('MongoDB save error:', err.message);
    }
  } else {
    console.log('No apiKey in response, not saving to DB');
  }
  
  return response.data;
};

// Login with API key and secret, save token to database
const login = async (apiKey, apiSecret) => {
  // Call NIBSS API to get JWT token
  const response = await nibssAxios.post('/api/auth/token', { apiKey, apiSecret });  
  
  console.log('NIBSS login response FULL:', JSON.stringify(response.data));
  
  // Extract token and fintech - handle both response formats
  let token = null;
  let fintech = null;
  
  // Check if response has nested data structure { success: true, data: { token, fintech } }
  if (response.data?.data?.token) {
    token = response.data.data.token;
    fintech = response.data.data.fintech;
    console.log('Using nested format (response.data.data)');
  }
  // Check if response has top-level structure { token, fintech }
  else if (response.data?.token) {
    token = response.data.token;
    fintech = response.data.fintech;
    console.log('Using top-level format (response.data)');
  }
  
  console.log('Extracted token exists:', !!token);
  console.log('Extracted fintech:', fintech);
  
  // If token received, save it in memory and database
  if (token) {
    setToken(token); // Save to in-memory storage
    console.log('Token set in memory');
    
    const tokenExpiry = new Date(Date.now() + 3600000); // 1 hour expiry
    
    try {
      const result = await User.findOneAndUpdate(
        { apiKey }, // Find user by API key
        {
          apiKey,
          apiSecret,
          name: fintech?.name || 'Unknown',
          email: fintech?.email || 'unknown@email.com',
          bankCode: fintech?.bankCode,
          bankName: fintech?.bankName,
          token: token,
          tokenExpiry,
        },
        { upsert: true, new: true } // Create if not exists
      );
      console.log('User saved/updated in MongoDB:', result ? 'SUCCESS' : 'FAILED');
    } catch (err) {
      console.error('Error saving user to MongoDB:', err.message);
    }
  } else {
    console.log('No token found in response!');
  }
  
  return response.data;
};

// Refresh the NIBSS API token using the current token
const refreshToken = async () => {
  const { getToken } = require('../config/env');
  const currentToken = getToken();
  if (!currentToken) return null;  
  try {
    // Call NIBSS API to refresh token
    const response = await nibssAxios.post('/api/auth/token', {}, {
      headers: { Authorization: `Bearer ${currentToken}` }
    });
    if (response.data.token) {
      setToken(response.data.token);
    }
    return response.data;
  } catch (error) {
    console.error('Token refresh error:', error.message);
    return null;
  }
};

// Get user by API key
const getUser = async (apiKey) => {
  return User.findOne({ apiKey });
};

// Get user by MongoDB ID
const getUserById = async (userId) => {
  return User.findById(userId);
};

// Export service functions
module.exports = {
  onboard,
  login,
  refreshToken,
  getUser,
  getUserById,
};
