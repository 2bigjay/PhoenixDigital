// Import Express framework
const express = require('express');
// Import route handlers
const authRoutes = require('./routes/auth.routes');
const identityRoutes = require('./routes/identity.routes');
const accountRoutes = require('./routes/account.routes');
const transferRoutes = require('./routes/transfer.routes');
// Import JWT authentication middleware
const authMiddleware = require('./middlewares/auth.middleware');

// Create Express application instance
const app = express();

// Parse incoming JSON requests
app.use(express.json());

// Public routes (no authentication required)
app.use('/api/auth', authRoutes);
app.use('/api/identity', identityRoutes);

// Protected routes (require JWT authentication)
app.use('/api/account', authMiddleware, accountRoutes);
app.use('/api/transfer', authMiddleware, transferRoutes);
app.use('/api/accounts', authMiddleware, accountRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Export app for use in server.js
module.exports = app;
