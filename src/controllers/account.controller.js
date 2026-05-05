// Import Joi for request validation
const Joi = require('joi');
// Import account service functions
const accountService = require('../services/account.service');
// Import User model to fetch authenticated user
const User = require('../models/user.model');

// Validation schema for creating account
const createAccountSchema = Joi.object({
  kycType: Joi.string().valid('bvn', 'nin').required(),
  kycID: Joi.string().pattern(/^\d{11}$/).required(),
  dob: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).required(),
}).unknown(true);

// Validation schema for account number (10 digits)
const nameEnquirySchema = Joi.object({
  accountNumber: Joi.string().pattern(/^\d{10}$/).required(),
});

// Create a new account with NIBSS (requires KYC verification + one account limit)
const createAccount = async (req, res) => {
  try {
    // Validate request body
    const { error, value } = createAccountSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message,
      });
    }

    // Get authenticated user from request (set by auth middleware)
    const user = await User.findById(req.user.userId);
    
    // Create account with NIBSS and save customer locally
    // This checks: 1) KYC verified, 2) One account limit
    const data = await accountService.createAccount(value.kycType, value.kycID, value.dob, user);
    res.status(201).json({
      success: true,
      data,
    });
  } catch (err) {
    // Handle specific errors: KYC not verified, account already exists
    if (err.message.includes('KYC verification') || err.message.includes('already has an account')) {
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }
    // Handle errors from NIBSS API or database
    const status = err.response?.status || 500;
    res.status(status).json({
      success: false,
      message: err.response?.data?.message || err.message,
      error: err.response?.data || {},
    });
  }
};

// Get account name by account number (name enquiry)
const nameEnquiry = async (req, res) => {
  try {
    const { accountNumber } = req.params;
    // Validate account number format
    const { error } = nameEnquirySchema.validate({ accountNumber });
    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Account number must be 10 digits',
      });
    }

    // Query NIBSS for account name
    const data = await accountService.nameEnquiry(accountNumber);
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    const status = err.response?.status || 500;
    res.status(status).json({
      success: false,
      message: err.response?.data?.message || err.message,
      error: err.response?.data || {},
    });
  }
};

// Get all accounts for the authenticated user
const getAccounts = async (req, res) => {
  try {
    // Get authenticated user from request
    const user = await User.findById(req.user.userId);
    
    // Fetch accounts from local database (or NIBSS if not found locally)
    const data = await accountService.getAccounts(user);
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    const status = err.response?.status || 500;
    res.status(status).json({
      success: false,
      message: err.response?.data?.message || err.message,
      error: err.response?.data || {},
    });
  }
};

// Get account balance by account number
const getAccountBalance = async (req, res) => {
  try {
    const { accountNumber } = req.params;
    // Validate account number format
    const { error } = nameEnquirySchema.validate({ accountNumber });
    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Account number must be 10 digits',
      });
    }

    // Query NIBSS for account balance
    const data = await accountService.getAccountBalance(accountNumber);
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    const status = err.response?.status || 500;
    res.status(status).json({
      success: false,
      message: err.response?.data?.message || err.message,
      error: err.response?.data || {},
    });
  }
};

// Export controller functions
module.exports = {
  createAccount,
  nameEnquiry,
  getAccounts,
  getAccountBalance,
};
