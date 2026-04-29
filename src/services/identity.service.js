// Import NIBSS API client (ACTIVE - identity endpoints are working)
const { nibssAxios } = require('../config/env');
// Import Customer model to update verification status
const Customer = require('../models/customer.model');

// ============================================
// INSERT BVN - NIBSS API (ACTIVE)
// ============================================
const insertBvn = async ({ bvn, firstName, lastName, dob, phone }) => {
  const response = await nibssAxios.post('/api/insertBvn', {
    bvn,
    firstName,
    lastName,
    dob,
    phone,
  });
  return response.data;
};

// ============================================
// INSERT NIN - NIBSS API (ACTIVE)
// ============================================
const insertNin = async ({ nin, firstName, lastName, dob, phone }) => {
  const response = await nibssAxios.post('/api/insertNin', {
    nin,
    firstName,
    lastName,
    dob,
    phone,
  });
  return response.data;
};

// ============================================
// VALIDATE BVN - NIBSS API + LOCAL VERIFICATION
// ============================================
const validateBvn = async (bvn, userId) => {
  const response = await nibssAxios.post('/api/validateBvn', { bvn });  
  
  // If validation successful, mark customer as verified in local DB
  if (response.data && response.data.success !== false) {
    await Customer.findOneAndUpdate(
      { bvn, user: userId },
      { isVerified: true, kycType: 'bvn', kycID: bvn },
      { upsert: true, new: true }
    );
  }
  
  return response.data;
};

// ============================================
// VALIDATE NIN - NIBSS API + LOCAL VERIFICATION
// ============================================
const validateNin = async (nin, userId) => {
  const response = await nibssAxios.post('/api/validateNin', { nin });  
  
  // If validation successful, mark customer as verified in local DB
  if (response.data && response.data.success !== false) {
    await Customer.findOneAndUpdate(
      { nin, user: userId },
      { isVerified: true, kycType: 'nin', kycID: nin },
      { upsert: true, new: true }
    );
  }
  
  return response.data;
};

// Export service functions
module.exports = {
  insertBvn,
  insertNin,
  validateBvn,
  validateNin,
};
