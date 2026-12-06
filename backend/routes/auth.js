const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'inotebook-dev-secret-change-in-prod';

// ROUTE 1: Create a User using POST "/api/auth/createuser"
router.post(
  '/createuser',
  [
    body('name', 'Name must be at least 2 characters').trim().isLength({ min: 2, max: 100 }),
    body('email', 'Please enter a valid email').isEmail().normalizeEmail(),
    body('password', 'Password must be at least 6 characters').isLength({ min: 6 }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg, errors: errors.array() });
    }

    try {
      const { name, email, password } = req.body;

      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ error: 'A user with this email already exists' });
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const user = await User.create({
        name,
        email,
        password: hashedPassword,
      });

      const payload = { user: { id: user.id } };
      const authToken = jwt.sign(payload, JWT_SECRET);

      return res.status(201).json({ authToken, userId: user.id });
    } catch (err) {
      console.error('Create user error:', err);
      return res.status(500).json({ error: 'Internal Server Error' });
    }
  }
);

// ROUTE 2: Authenticate a User using POST "/api/auth/login"
router.post(
  '/login',
  [
    body('email', 'Please enter a valid email').isEmail().normalizeEmail(),
    body('password', 'Password cannot be blank').notEmpty(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg, errors: errors.array() });
    }

    try {
      const { email, password } = req.body;

      const user = await User.findOne({ email });
      if (!user) {
        return res.status(400).json({ error: 'Invalid credentials' });
      }

      const passwordMatch = await bcrypt.compare(password, user.password);
      if (!passwordMatch) {
        return res.status(400).json({ error: 'Invalid credentials' });
      }

      const payload = { user: { id: user.id } };
      const authToken = jwt.sign(payload, JWT_SECRET);

      return res.json({ authToken, userId: user.id });
    } catch (err) {
      console.error('Login error:', err);
      return res.status(500).json({ error: 'Internal Server Error' });
    }
  }
);

// ROUTE 3: Get User details using POST "/api/auth/getuser"
router.post('/getuser', async (req, res) => {
  try {
    const userId = req.body.userId || req.query.userId;
    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ error: 'Valid userId is required' });
    }

    const user = await User.findById(userId).select('-password');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    return res.json(user);
  } catch (err) {
    console.error('Get user error:', err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

module.exports = router;