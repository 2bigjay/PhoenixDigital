// Import Joi for request validation
const Joi = require('joi');
// Import authentication service functions
const authService = require('../services/auth.service');

// Validation schema for onboarding (register new fintech)
const onboardSchema = Joi.object({
  name: Joi.string().required(),
  email: Joi.string().email().required(),
});

// Validation schema for login (get token)
const loginSchema = Joi.object({
  apiKey: Joi.string().required(),
  apiSecret: Joi.string().required(),
});

// Onboard a new fintech/bank with NIBSS
const onboard = async (req, res) => {
  try {
    // Validate request body
    const { error, value } = onboardSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message,
      });
    }

    // Call NIBSS onboard API and save user to database
    const data = await authService.onboard(value.name, value.email);
    const user = await authService.getUser(data.apiKey);
    
    // Return onboarding data with user ID
    res.status(201).json({
      success: true,
      data: {
        ...data,
        userId: user?._id?.toString(),
      },
    });
  } catch (err) {
    // Handle errors from NIBSS API or database
    const status = err.response?.status || 500;
    res.status(status).json({
      success: false,
      message: err.response?.data?.message || err.message,
      error: err.response?.data || {},
    });
  }
};

// Login with API key and secret to get JWT token
const login = async (req, res) => {
  try {
    // Validate request body
    const { error, value } = loginSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message,
      });
    }

    // Call NIBSS token API and save/update user in database
    const data = await authService.login(value.apiKey, value.apiSecret);
    const user = await authService.getUser(value.apiKey);
    
    // Return token with user ID
    res.status(200).json({
      success: true,
      data: {
        ...data,
        userId: user?._id?.toString(),
      },
    });
  } catch (err) {
    // Handle errors from NIBSS API or database
    const status = err.response?.status || 500;
    res.status(status).json({
      success: false,
      message: err.response?.data?.message || err.message,
      error: err.response?.data || {},
    });
  }
};

// Get user details by user ID
const getUser = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'userId is required',
      });
    }

    // Fetch user from database by ID
    const user = await authService.getUserById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Return user details (excluding sensitive data)
    res.status(200).json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        bankCode: user.bankCode,
        bankName: user.bankName,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// Export controller functions
module.exports = {
  onboard,
  login,
  getUser,
};
