// Import Joi for request validation
const Joi = require('joi');
// Import transfer service functions
const transferService = require('../services/transfer.service');
// Import User model to fetch authenticated user
const User = require('../models/user.model');

// Validation schema for transfer initiation
const transferSchema = Joi.object({
  fromAccount: Joi.string().pattern(/^\d{10}$/).required(),
  toAccount: Joi.string().pattern(/^\d{10}$/).required(),
  amount: Joi.number().positive().required(),
  narration: Joi.string().optional(),
});

// Initiate a transfer between two accounts
const transfer = async (req, res) => {
  try {
    // Validate request body
    const { error, value } = transferSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message,
      });
    }

    // Get authenticated user from request
    const user = await User.findById(req.user.userId);
    
    // Process transfer with NIBSS and save transaction locally
    const data = await transferService.transfer(
      value.fromAccount,
      value.toAccount,
      value.amount,
      value.narration,
      user
    );
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    // Handle specific errors like insufficient funds
    const status = err.response?.status || 500;
    const message = err.message === 'Insufficient funds' 
      ? 'Insufficient funds' 
      : err.response?.data?.message || err.message;
    res.status(status).json({
      success: false,
      message,
      error: err.response?.data || {},
    });
  }
};

// Get transaction status by transaction ID
const getTransactionStatus = async (req, res) => {
  try {
    const { transactionId } = req.params;
    if (!transactionId) {
      return res.status(400).json({
        success: false,
        message: 'Transaction ID is required',
      });
    }

    // Check local database first, then NIBSS if not found
    const data = await transferService.getTransactionStatus(transactionId);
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

// Get all transactions for the authenticated user
const getTransactions = async (req, res) => {
  try {
    // Get authenticated user from request
    const user = await User.findById(req.user.userId);
    
    // Fetch transactions from local database (or NIBSS if not found locally)
    const data = await transferService.getTransactions(user);
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    const status = err.response?.status || 500;
    res.status(status).json({
      success: false,
      message: err.message,
      error: err.response?.data || {},
    });
  }
};

// Export controller functions
module.exports = {
  transfer,
  getTransactionStatus,
  getTransactions,
};
