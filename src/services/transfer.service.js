const { nibssAxios } = require('../config/env');
const accountService = require('./account.service');
const Transaction = require('../models/transaction.model');

const transfer = async (userId, fromAccount, toAccount, amount) => {
  const enquiryResponse = await accountService.nameEnquiry(toAccount);
  
  if (!enquiryResponse.accountNumber) {
    throw new Error('Invalid recipient account');
  }

  const balanceResponse = await accountService.getAccountBalance(fromAccount);
  const currentBalance = parseFloat(balanceResponse.balance);
  const transferAmount = parseFloat(amount);

  if (transferAmount > currentBalance) {
    throw new Error('Insufficient funds');
  }

  const response = await nibssAxios.post('/api/transfer', {
    from: fromAccount,
    to: toAccount,
    amount: amount.toString()
  });
  
  const transactionDoc = new Transaction({
    transactionId: response.data.transactionId || `TX${Date.now()}`,
    fromAccount,
    toAccount,
    amount: parseFloat(amount),
    status: response.data.status || 'success',
    user: userId,
  });
  await transactionDoc.save();
  
  return response.data;
};

const getTransactionStatus = async (transactionId) => {
  const localTx = await Transaction.findOne({ transactionId });
  if (localTx) return { success: true, data: localTx };
  
  const response = await nibssAxios.get(`/api/transaction/${transactionId}`);
  return response.data;
};

const getTransactions = async (userId) => {
  return Transaction.find({ user: userId }).sort({ createdAt: -1 });
};

module.exports = {
  transfer,
  getTransactionStatus,
  getTransactions,
};