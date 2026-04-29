// Import JWT library for decoding tokens
const jwt = require('jsonwebtoken');
// Import functions for managing NIBSS token
const { getToken, isTokenExpired, clearToken, nibssAxios } = require('../config/env');
// Import User model
const User = require('../models/user.model');

// Authentication middleware to protect routes
const authMiddleware = async (req, res, next) => {
  // Get Authorization header from request
  const authHeader = req.headers.authorization;
  
  // Check if Authorization header exists and starts with 'Bearer '
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required',
    });
  }
  
  // Extract token from 'Bearer <token>'
  const token = authHeader.split(' ')[1];
  
  try {
    // Decode JWT token without verification (we just need the payload)
    const decoded = jwt.decode(token);
    
    // Validate decoded token has fintechId
    if (!decoded || !decoded.fintechId) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token',
      });
    }
    
    // Attach user info to request object for use in controllers
    req.user = { userId: decoded.fintechId };
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Invalid token',
    });
  }
};

module.exports = authMiddleware;
