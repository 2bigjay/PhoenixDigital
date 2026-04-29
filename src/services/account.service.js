// Import NIBSS API client (ACTIVE - NIBSS endpoints for accounts are working)
const { nibssAxios } = require('../config/env');
// Import Customer model for local database storage (ACTIVE)
const Customer = require('../models/customer.model');
// Import User model to get user reference
const User = require('../models/user.model');
// Import identity service to validate BVN/NIN before account creation
const identityService = require('./identity.service');

// ============================================
// CREATE ACCOUNT - WITH VERIFICATION CHECK + ONE ACCOUNT LIMIT
// ============================================
const createAccount = async (kycType, kycID, dob, user) => {
  // CHECK 1: Verify customer has completed KYC verification
  const existingCustomer = await Customer.findOne({ user: user?._id });
  
  if (existingCustomer && !existingCustomer.isVerified) {
    throw new Error('KYC verification required before account creation. Please validate your BVN or NIN first.');
  }
  
  // CHECK 2: Enforce one account per customer (max 1 account)
  if (existingCustomer && existingCustomer.accountNumber) {
    throw new Error('Customer already has an account (maximum 1 account allowed)');
  }
  
  // Call NIBSS API to create account
  const response = await nibssAxios.post('/api/account/create', {
    kycType,
    kycID,
    dob
  });  
  
  // Save to local database if account created successfully
  if (response.data.accountNumber) {
    await Customer.findOneAndUpdate(
      { user: user?._id }, // Find by user ID
      {
        customerId: response.data.customerId || '',
        accountNumber: response.data.accountNumber,
        accountName: response.data.accountName || '',
        kycType,
        kycID,
        dob,
        user: user?._id, // Reference to the User who owns this account
        isVerified: true, // Mark as verified since account was created
      },
      { upsert: true, new: true } // Create if not exists
    );
  }  
  
  return response.data;
};

// ============================================
// NAME ENQUIRY - NIBSS API (ACTIVE)
// ============================================
const nameEnquiry = async (accountNumber) => {
  const response = await nibssAxios.get(`/api/account/name-enquiry/${accountNumber}`);
  return response.data;
};

// ============================================
// GET ACCOUNTS - LOCAL FIRST, FALLBACK TO NIBSS
// ============================================
const getAccounts = async (user) => {
  // Try to get accounts from local database first
  const localAccounts = await Customer.find({ user: user?._id });
  if (localAccounts.length > 0) {
    return { count: localAccounts.length, accounts: localAccounts };
  }
  // Fallback to NIBSS API if not found locally
  const response = await nibssAxios.get('/api/accounts');
  return response.data;
};

// ============================================
// GET ACCOUNT BALANCE - NIBSS API (ACTIVE)
// ============================================
const getAccountBalance = async (accountNumber) => {
  const response = await nibssAxios.get(`/api/account/balance/${accountNumber}`);
  return response.data;
};

// Export service functions
module.exports = {
  createAccount,
  nameEnquiry,
  getAccounts,
  getAccountBalance,
};
