const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const Product = require('../models/Product');
const Scan = require('../models/Scan');
const User = require('../models/User');
const mockDb = require('../services/mockDbService');
const { getDbMode } = require('../config/db');
const { analyzeProduct } = require('../services/analysisService');
const { extractLabelWithGemini } = require('../services/geminiService');


// @route   GET api/products
// @desc    Get all analyzed products
// @access  Public
router.get('/', async (req, res) => {
  try {
    const isMock = getDbMode();
    let products;

    if (isMock) {
      products = await mockDb.getProducts();
    } else {
      products = await Product.find().sort({ createdAt: -1 });
    }

    res.json(products);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   POST api/products/analyze
// @desc    Analyze a product using OCR details or user form entry
// @access  Public
router.post('/analyze', async (req, res) => {
  let { image, name, brand, calories, protein, carbs, fat, servingSize, ingredientsText, cost, userId } = req.body;

  try {
    // If base64 image is uploaded, extract values using Gemini API first
    if (image) {
      console.log('Sending label image to Gemini API for extraction...');
      try {
        const extracted = await extractLabelWithGemini(image);
        console.log('Gemini Extraction Successful:', extracted);
        name = extracted.name;
        brand = extracted.brand;
        calories = extracted.calories;
        protein = extracted.protein;
        carbs = extracted.carbs;
        fat = extracted.fat;
        servingSize = extracted.servingSize;
        ingredientsText = extracted.ingredientsText;
      } catch (err) {
        console.warn('⚠️ Gemini OCR extraction failed. Falling back to default parser. Details:', err.message);
      }
    }

    if (!name || !calories || !protein) {
      return res.status(400).json({ msg: 'Please enter all required nutritional fields (Name, Calories, Protein)' });
    }
    // 1. Run protein score intelligence algorithm
    const analysis = analyzeProduct({
      name,
      brand: brand || 'Unknown Brand',
      calories,
      protein,
      carbs,
      fat,
      servingSize: servingSize || '1 Serving',
      ingredientsText: ingredientsText || '',
      cost: cost || 0
    });

    const productPayload = {
      name,
      brand: brand || 'Unknown Brand',
      image: 'https://images.unsplash.com/photo-1593095948071-474c5cc2989d?w=400&q=80',
      calories: Number(calories),
      protein: Number(protein),
      carbs: Number(carbs),
      fat: Number(fat),
      servingSize: servingSize || '1 Serving',
      ...analysis
    };

    const isMock = getDbMode();
    let product;

    if (isMock) {
      product = await mockDb.createProduct(productPayload);
      // Record scan history
      await mockDb.createScan({
        userId: userId || 'anonymous',
        productId: product.id,
        productName: product.name,
        brand: product.brand,
        proteinScore: product.proteinScore,
        verdict: product.verdict
      });
    } else {
      const uniqueId = `prod-${Date.now()}`;
      product = new Product({
        id: uniqueId,
        ...productPayload
      });
      await product.save();

      // Record scan history in MongoDB
      const scan = new Scan({
        userId: userId || 'anonymous',
        productId: uniqueId,
        productName: product.name,
        brand: product.brand,
        proteinScore: product.proteinScore,
        verdict: product.verdict
      });
      await scan.save();
    }

    res.json(product);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error during analysis');
  }
});

// @route   GET api/products/:id
// @desc    Get product details by ID and its reviews
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const isMock = getDbMode();
    let product;
    let comments;

    if (isMock) {
      product = await mockDb.getProductById(req.params.id);
      comments = await mockDb.getCommentsByProduct(req.params.id);
    } else {
      product = await Product.findOne({ id: req.params.id });
      // In MongoDB we can have a separate Comments model or simple schema
      // For simplicity, we will query mockDb comments or fallback cleanly
      comments = await mockDb.getCommentsByProduct(req.params.id);
    }

    if (!product) {
      return res.status(404).json({ msg: 'Product not found' });
    }

    res.json({ product, comments });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   POST api/products/:id/comments
// @desc    Add a review/comment to a product
// @access  Private (Allows mock names if anonymous or overrides)
router.post('/:id/comments', async (req, res) => {
  const { username, rating, text } = req.body;

  if (!rating || !text) {
    return res.status(400).json({ msg: 'Please provide rating and comment text' });
  }

  try {
    const commentData = {
      productId: req.params.id,
      username: username || 'anonymous_lifter',
      rating: Number(rating),
      text
    };

    // We can save to our mockDb reviewer system
    const newComment = await mockDb.createComment(commentData);
    res.json(newComment);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error saving comment');
  }
});

// @route   POST api/products/save/:id
// @desc    Bookmark a product for the user
// @access  Private
router.post('/save/:id', authMiddleware, async (req, res) => {
  try {
    const isMock = getDbMode();
    
    if (isMock) {
      const user = await mockDb.findUserById(req.user.id);
      if (!user) return res.status(404).json({ msg: 'User not found' });
      
      const saved = user.savedProducts || [];
      if (!saved.includes(req.params.id)) {
        saved.push(req.params.id);
      }
      await mockDb.saveUserSavedProducts(req.user.id, saved);
      return res.json({ savedProducts: saved });
    } else {
      const user = await User.findById(req.user.id);
      if (!user) return res.status(404).json({ msg: 'User not found' });
      
      if (!user.savedProducts.includes(req.params.id)) {
        user.savedProducts.push(req.params.id);
        await user.save();
      }
      return res.json({ savedProducts: user.savedProducts });
    }
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// @route   POST api/products/unsave/:id
// @desc    Remove product from user bookmarks
// @access  Private
router.post('/unsave/:id', authMiddleware, async (req, res) => {
  try {
    const isMock = getDbMode();
    
    if (isMock) {
      const user = await mockDb.findUserById(req.user.id);
      if (!user) return res.status(404).json({ msg: 'User not found' });
      
      let saved = user.savedProducts || [];
      saved = saved.filter(id => id !== req.params.id);
      await mockDb.saveUserSavedProducts(req.user.id, saved);
      return res.json({ savedProducts: saved });
    } else {
      const user = await User.findById(req.user.id);
      if (!user) return res.status(404).json({ msg: 'User not found' });
      
      user.savedProducts = user.savedProducts.filter(id => id !== req.params.id);
      await user.save();
      return res.json({ savedProducts: user.savedProducts });
    }
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

module.exports = router;
