// Load environment variables from .env file
require('dotenv').config();
// Import Express app configuration
const app = require('./src/app');
// Import MongoDB connection function
const connectDB = require('./src/config/database');
// Import function to load NIBSS token from database
const { loadTokenFromDB } = require('./src/config/env');

// Get port from environment or default to 3000
const PORT = process.env.PORT || 3000;

// Connect to MongoDB, then load saved token, then start server
connectDB().then(async () => {
  // Load the NIBSS API token from database (if exists and not expired)
  await loadTokenFromDB();
  // Start Express server
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
});
