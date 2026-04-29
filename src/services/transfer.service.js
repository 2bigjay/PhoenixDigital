// Import NIBSS API client (commented out - NIBSS transfer endpoint is currently down)
// const { nibssAxios } = require('../config/env');
// Import Transaction model for local database storage
const Transaction = require('../models/transaction.model');
// Import User model to get user reference
const User = require('../models/user.model');

// ============================================
// TRANSFER ENDPOINT - CURRENTLY IN LOCAL MODE
// ============================================
// TODO: When NIBSS API is working again, uncomment the nibssAxios import above
// and replace this function with the NIBSS API call version below:
/*
const transfer = async (fromAccount, toAccount, amount, narration, user) => {
  const response = await nibssAxios.post('/api/transfer', {
    from: fromAccount,
    to: toAccount,
    amount,
    narration,
  });
  
  if (response.data.transactionId) {
    await Transaction.findOneAndUpdate(
      { transactionId: response.data.transactionId },
      {
        transactionId: response.data.transactionId,
        fromAccount,
        toAccount,
        amount,
        narration,
        status: response.data.status || 'success',
        user: user?._id,
      },
      { upsert: true, new: true }
    );
  }
  return response.data;
};
*/

// LOCAL MODE: Simulates transfer without NIBSS API (currently active)
const transfer = async (fromAccount, toAccount, amount, narration, user) => {
  // Generate a mock transaction ID for local testing
  const transactionId = 'TXN' + Date.now() + Math.floor(Math.random() * 1000);
  
  // Save transaction to local database
  const transaction = await Transaction.findOneAndUpdate(
    { transactionId },
    {
      transactionId,
      fromAccount,
      toAccount,
      amount,
      narration,
      status: 'success',
      user: user?._id,
    },
    { upsert: true, new: true }
  );
  
  return {
    success: true,
    transactionId: transaction.transactionId,
    status: 'success',
    message: 'Transfer completed (local mode)',
  };
};

// ============================================
// GET TRANSACTION STATUS - LOCAL ONLY
// ============================================
// TODO: When NIBSS is working, uncomment this to enable NIBSS fallback:
/*
const getTransactionStatus = async (transactionId) => {
  const localTx = await Transaction.findOne({ transactionId });
  if (localTx) return { success: true, data: localTx };
  
  const response = await nibssAxios.get(`/api/transaction/${transactionId}`);
  return response.data;
};
*/

// LOCAL MODE: Only checks local database (currently active)
const getTransactionStatus = async (transactionId) => {
  const localTx = await Transaction.findOne({ transactionId });
  if (localTx) return { success: true, data: localTx };
  
  return { success: false, message: 'Transaction not found locally' };
};

// ============================================
// GET ALL TRANSACTIONS - LOCAL ONLY
// ============================================
// TODO: When NIBSS is working, uncomment this to enable NIBSS fallback:
/*
const getTransactions = async (user) => {
  const localTxs = await Transaction.find({ user: user?._id }).sort({ createdAt: -1 });
  if (localTxs.length > 0) return { transactions: localTxs };
  
  const response = await nibssAxios.get('/api/transfer');
  return response.data;
};
*/

// LOCAL MODE: Only returns local transactions (currently active)
const getTransactions = async (user) => {
  const localTxs = await Transaction.find({ user: user?._id }).sort({ createdAt: -1 });
  return { transactions: localTxs };
};

// Export service functions
module.exports = {
  transfer,
  getTransactionStatus,
  getTransactions,
};
