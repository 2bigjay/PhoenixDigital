// Load environment variables
require('dotenv').config();
// Import Mongoose for MongoDB object modeling
const mongoose = require('mongoose');

// Connect to MongoDB Atlas using URI from environment variables
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected');
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
