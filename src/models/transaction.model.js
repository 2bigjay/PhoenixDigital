// Import Mongoose for MongoDB object modeling
const mongoose = require('mongoose');

// Define Transaction schema for storing transfer records
const transactionSchema = new mongoose.Schema({
  // Unique transaction ID from NIBSS
  transactionId: { type: String, required: true, unique: true },
  // Sender's 10-digit account number
  fromAccount: { type: String, required: true },
  // Receiver's 10-digit account number
  toAccount: { type: String, required: true },
  // Transfer amount
  amount: { type: Number, required: true },
  // Transfer description/note
  narration: { type: String },
  // Transaction status ('success', 'failed', etc.)
  status: { type: String, default: 'success' },
  // Reference to the User who initiated the transfer
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  // Transaction date
  createdAt: { type: Date, default: Date.now },
});

// Export Transaction model
module.exports = mongoose.model('Transaction', transactionSchema);
