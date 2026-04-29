// Import Express Router
const express = require('express');
// Import identity controller functions
const identityController = require('../controllers/identity.controller');

// Create router instance
const router = express.Router();

// POST /api/identity/insertBvn - Register BVN with NIBSS
router.post('/insertBvn', identityController.insertBvn);

// POST /api/identity/insertNin - Register NIN with NIBSS
router.post('/insertNin', identityController.insertNin);

// POST /api/identity/validateBvn - Validate BVN with NIBSS
router.post('/validateBvn', identityController.validateBvn);

// POST /api/identity/validateNin - Validate NIN with NIBSS
router.post('/validateNin', identityController.validateNin);

// Export router
module.exports = router;
