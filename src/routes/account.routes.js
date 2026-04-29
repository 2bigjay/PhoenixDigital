// Import Express Router
const express = require('express');
// Import account controller functions
const accountController = require('../controllers/account.controller');

// Create router instance
const router = express.Router();

// POST /api/account/create - Create new account with NIBSS
router.post('/create', accountController.createAccount);

// GET /api/account/name-enquiry/:accountNumber - Get account name by number
router.get('/name-enquiry/:accountNumber', accountController.nameEnquiry);

// GET /api/account/ - Get all accounts for the authenticated user
router.get('/', accountController.getAccounts);

// GET /api/account/balance/:accountNumber - Get account balance
router.get('/balance/:accountNumber', accountController.getAccountBalance);

// Export router
module.exports = router;
