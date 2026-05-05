// Import Joi for request validation
const Joi = require('joi');
// Import identity service functions
const identityService = require('../services/identity.service');

// Validation schema for BVN insertion
const bvnSchema = Joi.object({
  bvn: Joi.string().pattern(/^\d{11}$/).required(),
  firstName: Joi.string().required(),
  lastName: Joi.string().required(),
  dob: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).required(),
  phone: Joi.string().required(),
});

// Validation schema for NIN insertion
const ninSchema = Joi.object({
  nin: Joi.string().pattern(/^\d{11}$/).required(),
  firstName: Joi.string().required(),
  lastName: Joi.string().required(),
  dob: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).required(),
  phone: Joi.string().required(),
});

// Insert BVN information into NIBSS
const insertBvn = async (req, res) => {
  try {
    const { error, value } = bvnSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message,
      });
    }

    const data = await identityService.insertBvn(value);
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

// Insert NIN information into NIBSS
const insertNin = async (req, res) => {
  try {
    const { error, value } = ninSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message,
      });
    }

    const data = await identityService.insertNin(value);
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

// Validate BVN with NIBSS and track verification status
const validateBvn = async (req, res) => {
  try {
    const { bvn } = req.body;
    if (!bvn) {
      return res.status(400).json({
        success: false,
        message: 'BVN is required',
      });
    }

    if (!req.user?.userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication error: userId not found in token',
      });
    }

    // Pass userId to track verification in local DB
    const data = await identityService.validateBvn(bvn, req.user.userId);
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

// Validate NIN with NIBSS and track verification status
const validateNin = async (req, res) => {
  try {
    const { nin } = req.body;
    if (!nin) {
      return res.status(400).json({
        success: false,
        message: 'NIN is required',
      });
    }

    if (!req.user?.userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication error: userId not found in token',
      });
    }

    // Pass userId to track verification in local DB
    const data = await identityService.validateNin(nin, req.user.userId);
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
  insertBvn,
  insertNin,
  validateBvn,
  validateNin,
};
