// Import Express Router
const express = require('express');
// Import authentication controller functions
const authController = require('../controllers/auth.controller');

// Create router instance
const router = express.Router();

// POST /api/auth/onboard - Register a new fintech/bank
router.post('/onboard', authController.onboard);

// POST /api/auth/token - Login and get JWT token
router.post('/token', authController.login);

// GET /api/auth/user/:userId - Get user details by ID
router.get('/user/:userId', authController.getUser);

// Export router
module.exports = router;
