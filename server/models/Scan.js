const mongoose = require('mongoose');

const ScanSchema = new mongoose.Schema({
  userId: {
    type: String, // Can be user ID or 'anonymous'
    required: true
  },
  productId: {
    type: String,
    required: true
  },
  productName: {
    type: String,
    required: true
  },
  brand: {
    type: String,
    required: true
  },
  proteinScore: {
    type: Number,
    required: true
  },
  verdict: {
    type: String,
    required: true
  },
  date: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Scan', ScanSchema);
