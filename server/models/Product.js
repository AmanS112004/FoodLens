const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
  id: {
    type: String,
    unique: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  brand: {
    type: String,
    required: true,
    trim: true
  },
  image: {
    type: String,
    default: ''
  },
  calories: {
    type: Number,
    required: true
  },
  protein: {
    type: Number,
    required: true
  },
  carbs: {
    type: Number,
    required: true
  },
  fat: {
    type: Number,
    required: true
  },
  servingSize: {
    type: String,
    required: true
  },
  proteinDensity: {
    type: Number, // Percentage of calories derived from protein
    default: 0
  },
  costPerProtein: {
    type: Number, // Cost per gram of protein
    default: 0
  },
  proteinScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  verdict: {
    type: String,
    enum: ['Excellent', 'Good', 'Average', 'Average - High Sugar', 'Avoid'],
    required: true
  },
  sourceQuality: {
    type: String,
    default: ''
  },
  ingredientQuality: {
    type: String,
    default: ''
  },
  processingLevel: {
    type: String,
    default: 'Processed'
  },
  addedSugars: {
    type: Number,
    default: 0
  },
  fillers: [{
    type: String
  }],
  artificialSweeteners: [{
    type: String
  }],
  categories: [{
    type: String
  }],
  explanation: {
    type: String,
    default: ''
  },
  alternatives: [{
    type: String
  }],
  fullAnalysis: {
    type: Object
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Product', ProductSchema);
