require('dotenv').config();
const axios = require('axios');

let storedToken = null;
let tokenExpiry = null;

const nibssAxios = axios.create({
  baseURL: process.env.NIBSS_BASE_URL,
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});

nibssAxios.interceptors.request.use(async (config) => {
  console.log('Request to NIBSS:', config.url, '| Token present:', !!storedToken);
  
  // Don't add token for the token endpoint (we're trying to GET a token)
  if (config.url.includes('/api/auth/token') && !storedToken) {
    console.log('Skipping token for auth/token endpoint');
    return config;
  }
  
  // If no token in memory, try to load from DB
  if (!storedToken) {
    console.log('No token in memory, trying to load from DB...');
    const User = require('../models/user.model');
    const user = await User.findOne({ token: { $exists: true } }).sort({ tokenExpiry: -1 });
    if (user && user.token && user.tokenExpiry > Date.now()) {
      storedToken = user.token;
      tokenExpiry = user.tokenExpiry;
      console.log('Token loaded from DB on demand, expires:', new Date(user.tokenExpiry));
    } else {
      console.log('No valid token found in DB. User:', user?.apiKey, 'Has token:', !!user?.token, 'Expiry:', user?.tokenExpiry);
    }
  }
  
  if (storedToken) {
    config.headers.Authorization = `Bearer ${storedToken}`;
    console.log('Authorization header set');
  } else {
    console.log('WARNING: No token to send to NIBSS!');
  }
  return config;
});

nibssAxios.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401 && storedToken) {
      const authService = require('../services/auth.service');
      try {
        const newTokenData = await authService.refreshToken();
        if (newTokenData) {
          storedToken = newTokenData.token;
          error.config.headers.Authorization = `Bearer ${storedToken}`;
          return nibssAxios.request(error.config);
        }
      } catch (refreshError) {
        console.error('Token refresh failed:', refreshError.message);
      }
    }
    return Promise.reject(error);
  }
);

const setToken = (token, expiryTime = 3600000) => {
  storedToken = token;
  tokenExpiry = Date.now() + expiryTime;
  console.log('Token set in memory, expires:', new Date(tokenExpiry));
};

const getToken = () => storedToken;

const isTokenExpired = () => {
  if (!tokenExpiry) return true;
  return Date.now() >= tokenExpiry;
};

const clearToken = () => {
  storedToken = null;
  tokenExpiry = null;
};

const loadTokenFromDB = async () => {
  try {
    const User = require('../models/user.model');
    const user = await User.findOne({ token: { $exists: true } }).sort({ tokenExpiry: -1 });
    if (user && user.token && user.tokenExpiry > Date.now()) {
      storedToken = user.token;
      tokenExpiry = user.tokenExpiry;
      console.log('Token loaded from DB on startup, expires:', new Date(user.tokenExpiry));
    } else {
      console.log('No valid token in DB on startup. User found:', !!user, 'Has token:', !!user?.token, 'Expiry valid:', user?.tokenExpiry > Date.now());
    }
  } catch (err) {
    console.error('ERROR loading token from DB:', err.message);
  }
};

module.exports = {
  nibssAxios,
  setToken,
  getToken,
  isTokenExpired,
  clearToken,
  loadTokenFromDB,
};
