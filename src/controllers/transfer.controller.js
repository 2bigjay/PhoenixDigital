const Joi = require('joi');
const transferService = require('../services/transfer.service');

const transferSchema = Joi.object({
  userId: Joi.string().required(),
  from: Joi.string().pattern(/^\d{10}$/).required(),
  to: Joi.string().pattern(/^\d{10}$/).required(),
  amount: Joi.string().pattern(/^\d+$/).required(),
});

const transfer = async (req, res) => {
  try {
    const { error, value } = transferSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message,
      });
    }

    const data = await transferService.transfer(value.userId, value.from, value.to, value.amount);
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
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

const getTransactionStatus = async (req, res) => {
  try {
    const { transactionId } = req.params;
    if (!transactionId) {
      return res.status(400).json({
        success: false,
        message: 'Transaction ID is required',
      });
    }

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

const getTransactions = async (req, res) => {
  try {
    const { userId } = req.query;
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'userId is required',
      });
    }

    const data = await transferService.getTransactions(userId);
    res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
      error: err.response?.data || {},
    });
  }
};

module.exports = {
  transfer,
  getTransactionStatus,
  getTransactions,
};