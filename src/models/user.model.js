// Import Mongoose for MongoDB object modeling
const mongoose = require('mongoose');

// Define User schema for storing fintech/bank credentials
const userSchema = new mongoose.Schema({
  // Unique API key received from NIBSS onboarding
  apiKey: { 
    type: String, 
    required: true, 
    unique: true 
  },
  // Secret key for authentication with NIBSS
  apiSecret: { 
    type: String, 
    required: true 
  },
  // Fintech/bank name
  name: { 
    type: String, 
    required: true 
  },
  // Email address (must be unique)
  email: { 
    type: String, 
    required: true, 
    unique: true 
  },
  // Bank code assigned by NIBSS
  bankCode: String,
  // Bank name assigned by NIBSS
  bankName: String,
  // JWT token for authenticating with NIBSS API
  token: String,
  // Token expiration timestamp
  tokenExpiry: Date,
  // Account creation date
  createdAt: { type: Date, default: Date.now },
});

// Export User model
module.exports = mongoose.model('User', userSchema);
