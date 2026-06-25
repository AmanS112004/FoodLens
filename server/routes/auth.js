const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const authMiddleware = require('../middleware/auth');
const User = require('../models/User');
const mockDb = require('../services/mockDbService');
const { getDbMode } = require('../config/db');

// @route   POST api/auth/register
// @desc    Register a user
// @access  Public
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ msg: 'Please enter all fields' });
  }

  try {
    const isMock = getDbMode();
    let existingUser;

    if (isMock) {
      existingUser = await mockDb.findUserByEmail(email);
    } else {
      existingUser = await User.findOne({ email });
    }

    if (existingUser) {
      return res.status(400).json({ msg: 'User already exists' });
    }

    let newUser;
    if (isMock) {
      newUser = await mockDb.createUser({ name, email, password });
    } else {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      newUser = new User({ name, email, password: hashedPassword });
      await newUser.save();
    }

    const payload = {
      user: {
        id: isMock ? newUser.id : newUser._id.toString()
      }
    };

    jwt.sign(
      payload,
      process.env.JWT_SECRET || 'super_secret_protein_key_123_abc_987654',
      { expiresIn: '7d' },
      (err, token) => {
        if (err) throw err;
        res.json({
          token,
          user: {
            id: payload.user.id,
            name: newUser.name,
            email: newUser.email,
            savedProducts: []
          }
        });
      }
    );
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   POST api/auth/login
// @desc    Authenticate user & get token
// @access  Public
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ msg: 'Please enter all fields' });
  }

  try {
    const isMock = getDbMode();
    let user;

    if (isMock) {
      user = await mockDb.findUserByEmail(email);
    } else {
      user = await User.findOne({ email });
    }

    if (!user) {
      return res.status(400).json({ msg: 'Invalid credentials' });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ msg: 'Invalid credentials' });
    }

    const payload = {
      user: {
        id: isMock ? user.id : user._id.toString()
      }
    };

    jwt.sign(
      payload,
      process.env.JWT_SECRET || 'super_secret_protein_key_123_abc_987654',
      { expiresIn: '7d' },
      (err, token) => {
        if (err) throw err;
        res.json({
          token,
          user: {
            id: payload.user.id,
            name: user.name,
            email: user.email,
            savedProducts: user.savedProducts || []
          }
        });
      }
    );
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/auth/me
// @desc    Get current logged in user details
// @access  Private
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const isMock = getDbMode();
    let user;

    if (isMock) {
      user = await mockDb.findUserById(req.user.id);
    } else {
      user = await User.findById(req.user.id).select('-password');
    }

    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }

    res.json(user);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
