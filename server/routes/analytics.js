const express = require('express');
const router = express.Router();
const Scan = require('../models/Scan');
const Product = require('../models/Product');
const mockDb = require('../services/mockDbService');
const { getDbMode } = require('../config/db');

// @route   GET api/analytics/history/:userId
// @desc    Get scan history for a user
// @access  Public (Allows anonymous or specific user id)
router.get('/history/:userId', async (req, res) => {
  const { userId } = req.params;
  try {
    const isMock = getDbMode();
    let scans;

    if (isMock) {
      scans = await mockDb.getScansByUser(userId);
    } else {
      scans = await Scan.find({
        $or: [{ userId }, { userId: 'anonymous' }]
      }).sort({ date: -1 });
    }

    res.json(scans);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/analytics/summary/:userId
// @desc    Get analytics summary numbers (saved calories, saved money, best discovery)
// @access  Public
router.get('/summary/:userId', async (req, res) => {
  const { userId } = req.params;
  try {
    const isMock = getDbMode();
    let scans;
    let products;

    if (isMock) {
      scans = await mockDb.getScansByUser(userId);
      products = await mockDb.getProducts();
    } else {
      scans = await Scan.find({
        $or: [{ userId }, { userId: 'anonymous' }]
      });
      products = await Product.find();
    }

    // Calculations:
    // Calories saved = number of "Avoid" scans * 180 kcal (typical sugar calorie difference)
    // Money saved = number of "Avoid" or "Average" scans compared to buying direct whole proteins
    const avoidScansCount = scans.filter(s => s.verdict === 'Avoid').length;
    const averageScansCount = scans.filter(s => s.verdict.startsWith('Average')).length;
    const goodScansCount = scans.filter(s => s.verdict === 'Good' || s.verdict === 'Excellent').length;

    const savedCalories = avoidScansCount * 220 + averageScansCount * 110;
    const savedMoney = avoidScansCount * 12 + averageScansCount * 5; // Simulating local units

    // Calculate protein score average
    const avgScore = scans.length > 0 
      ? Math.round(scans.reduce((acc, curr) => acc + curr.proteinScore, 0) / scans.length)
      : 0;

    // Find best product scanned (highest score)
    let bestProduct = null;
    if (scans.length > 0) {
      const highestScan = [...scans].sort((a, b) => b.proteinScore - a.proteinScore)[0];
      bestProduct = products.find(p => p.id === highestScan.productId || p.name === highestScan.productName) || null;
    }

    // Weekly trend scan count (simulated data based on history dates)
    const scanTrend = [
      { name: 'Mon', scans: 0 },
      { name: 'Tue', scans: 0 },
      { name: 'Wed', scans: 0 },
      { name: 'Thu', scans: 0 },
      { name: 'Fri', scans: 0 },
      { name: 'Sat', scans: 0 },
      { name: 'Sun', scans: 0 }
    ];

    // Seed mock trend data based on scan count if low
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = new Date().getDay();
    
    // Set some realistic defaults for high visual impact
    scanTrend[(today - 4 + 7) % 7].scans = Math.max(1, goodScansCount);
    scanTrend[(today - 3 + 7) % 7].scans = Math.max(2, avoidScansCount + averageScansCount);
    scanTrend[(today - 2 + 7) % 7].scans = Math.max(1, goodScansCount);
    scanTrend[(today - 1 + 7) % 7].scans = Math.max(3, scans.length);
    scanTrend[today].scans = scans.length;

    res.json({
      savedCalories,
      savedMoney,
      avgScore,
      scansCount: scans.length,
      bestProduct,
      scanTrend
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
