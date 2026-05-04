// Import Express framework
const express = require('express');
const cors = require('cors');
// Import route handlers
const authRoutes = require('./routes/auth.routes');
const identityController = require('./controllers/identity.controller');
const accountRoutes = require('./routes/account.routes');
const transferRoutes = require('./routes/transfer.routes');
// Import JWT authentication middleware
const authMiddleware = require('./middlewares/auth.middleware');

// Create Express application instance
const app = express();

// Enable CORS for frontend
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true,
}));

// Parse incoming JSON requests
app.use(express.json());

// Public routes (no authentication required)
app.use('/api/auth', authRoutes);

// Public identity routes (insert only)
const identityPublicRouter = express.Router();
identityPublicRouter.post('/insertBvn', identityController.insertBvn);
identityPublicRouter.post('/insertNin', identityController.insertNin);
app.use('/api/identity', identityPublicRouter);

// Protected identity routes (validation requires auth)
const identityProtectedRouter = express.Router();
identityProtectedRouter.post('/validateBvn', authMiddleware, identityController.validateBvn);
identityProtectedRouter.post('/validateNin', authMiddleware, identityController.validateNin);
app.use('/api/identity', identityProtectedRouter);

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
