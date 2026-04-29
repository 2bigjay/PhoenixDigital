// Import Mongoose for MongoDB object modeling
const mongoose = require('mongoose');

// Define Customer schema for storing account information
const customerSchema = new mongoose.Schema({
  // Customer ID from NIBSS
  customerId: { type: String, required: true, unique: true },
  // 10-digit account number
  accountNumber: { type: String, required: true, unique: true },
  // Account holder name
  accountName: { type: String, required: true },
  // Bank Verification Number (11 digits)
  bvn: { type: String },
  // National Identity Number (11 digits)
  nin: { type: String },
  // Type of KYC used ('bvn' or 'nin')
  kycType: { type: String, enum: ['bvn', 'nin'] },
  // The actual BVN or NIN value
  kycID: { type: String },
  // Date of birth (YYYY-MM-DD format)
  dob: { type: String },
  // Reference to the User who owns this account
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  // Verification status - must be true before account creation
  isVerified: { type: Boolean, default: false },
  // Account creation date
  createdAt: { type: Date, default: Date.now },
});

// Export Customer model
module.exports = mongoose.model('Customer', customerSchema);
