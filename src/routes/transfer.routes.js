// Import Express Router
const express = require('express');
// Import transfer controller functions
const transferController = require('../controllers/transfer.controller');

// Create router instance
const router = express.Router();

// POST /api/transfer/ - Initiate a transfer between accounts
router.post('/', transferController.transfer);

// GET /api/transfer/:transactionId - Get transaction status by ID
router.get('/:transactionId', transferController.getTransactionStatus);

// GET /api/transfer/ - Get all transactions for the authenticated user
router.get('/', transferController.getTransactions);

// Export router
module.exports = router;
