const jwt = require('jsonwebtoken');
const { getToken, isTokenExpired, clearToken, nibssAxios } = require('../config/env');
const User = require('../models/user.model');

const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required',
    });
  }
  
  const token = authHeader.split(' ')[1];
  
  try {
    const decoded = jwt.decode(token);
    
    if (!decoded) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token',
      });
    }
    
    const userId = decoded.fintechId || decoded.userId || decoded.id || decoded.sub;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token: missing user identifier',
      });
    }
    
    req.user = {
      userId,
      decoded,
    };
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Invalid token',
    });
  }
};

module.exports = authMiddleware;