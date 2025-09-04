const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { sendWelcomeEmail } = require('../utils/emailService');
const { authenticateToken } = require('../middleware/auth');
const mongoose = require('mongoose');

const router = express.Router();

// Check if database is connected
const isDatabaseConnected = () => {
  return mongoose.connection.readyState === 1;
};

// Demo user data
const DEMO_USERS = [
  {
    _id: 'demo-user-1',
    name: 'Demo User',
    email: 'demo@example.com',
    password: 'demo123',
    role: 'user',
    isActive: true,
    avatar: null,
    lastLogin: new Date()
  },
  {
    _id: 'demo-admin-1',
    name: 'Demo Admin',
    email: 'admin@example.com',
    password: 'admin123',
    role: 'admin',
    isActive: true,
    avatar: null,
    lastLogin: new Date()
  }
];

// Generate JWT tokens
const generateTokens = (userId) => {
  const accessToken = jwt.sign(
    { userId },
    process.env.JWT_SECRET || 'demo-secret-key',
    { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
  );
  
  const refreshToken = jwt.sign(
    { userId },
    process.env.JWT_REFRESH_SECRET || 'demo-refresh-secret-key',
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
  );
  
  return { accessToken, refreshToken };
};

// Helper function to create demo user response
const createDemoUserResponse = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  isActive: user.isActive,
  avatar: user.avatar,
  lastLogin: user.lastLogin,
  createdAt: new Date(),
  updatedAt: new Date()
});

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post('/register', [
  body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
], async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed',
        errors: errors.array() 
      });
    }

    const { name, email, password } = req.body;

    // If database is not connected, return demo mode message
    if (!isDatabaseConnected()) {
      return res.status(503).json({ 
        message: 'Demo mode: Registration is not available. Use demo accounts instead.',
        demoAccounts: [
          { email: 'demo@example.com', password: 'demo123' },
          { email: 'admin@example.com', password: 'admin123' }
        ]
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    // Create new user
    const user = new User({
      name,
      email,
      password
    });

    await user.save();

    // Generate tokens
    const { accessToken, refreshToken } = generateTokens(user._id);

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Send welcome email
    try {
      await sendWelcomeEmail(user.email, user.name);
    } catch (emailError) {
      console.error('Failed to send welcome email:', emailError);
    }

    res.status(201).json({
      message: 'User registered successfully',
      user: user.toPublicJSON(),
      accessToken,
      refreshToken
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error during registration' });
  }
});

// @route   POST /api/auth/login
// @desc    Authenticate user & get token
// @access  Public
router.post('/login', [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
], async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed',
        errors: errors.array() 
      });
    }

    const { email, password } = req.body;

    // Always check demo accounts first (for convenience)
    const demoUser = DEMO_USERS.find(user => 
      user.email === email && user.password === password
    );
    
    if (demoUser) {
      // Generate tokens for demo user
      const { accessToken, refreshToken } = generateTokens(demoUser._id);
      
      res.json({
        message: 'Demo login successful',
        user: createDemoUserResponse(demoUser),
        accessToken,
        refreshToken,
        isDemo: true
      });
      return;
    }

    // If not a demo user and database is connected, try real authentication
    if (isDatabaseConnected()) {
      // Check if user exists
      const user = await User.findOne({ email });
      if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      // Check if user is active
      if (!user.isActive) {
        return res.status(401).json({ message: 'Account is deactivated' });
      }

      // Check password
      const isPasswordValid = await user.comparePassword(password);
      if (!isPasswordValid) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      // Generate tokens
      const { accessToken, refreshToken } = generateTokens(user._id);

      // Update last login
      user.lastLogin = new Date();
      await user.save();

      res.json({
        message: 'Login successful',
        user: user.toPublicJSON(),
        accessToken,
        refreshToken
      });
    } else {
      // Database not connected, only demo accounts available
      return res.status(503).json({ 
        message: 'Database not connected. Only demo accounts are available.',
        demoAccounts: [
          { email: 'demo@example.com', password: 'demo123' },
          { email: 'admin@example.com', password: 'admin123' }
        ]
      });
    }

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// @route   POST /api/auth/refresh
// @desc    Refresh access token
// @access  Public
router.post('/refresh', [
  body('refreshToken')
    .notEmpty()
    .withMessage('Refresh token is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed',
        errors: errors.array() 
      });
    }

    const { refreshToken } = req.body;

    // Verify refresh token
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || 'demo-refresh-secret-key');
    
    // If database is not connected, check demo users
    if (!isDatabaseConnected()) {
      const demoUser = DEMO_USERS.find(user => user._id === decoded.userId);
      if (demoUser) {
        // Generate new access token for demo user
        const accessToken = jwt.sign(
          { userId: demoUser._id },
          process.env.JWT_SECRET || 'demo-secret-key',
          { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
        );

        res.json({
          message: 'Demo token refreshed successfully',
          accessToken,
          isDemo: true
        });
        return;
      }
    }
    
    // Check if user exists and is active
    const user = await User.findById(decoded.userId).select('-password');
    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'Invalid refresh token' });
    }

    // Generate new access token
    const accessToken = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
    );

    res.json({
      message: 'Token refreshed successfully',
      accessToken
    });

  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Refresh token expired' });
    }
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: 'Invalid refresh token' });
    }
    console.error('Token refresh error:', error);
    res.status(500).json({ message: 'Server error during token refresh' });
  }
});

// @route   POST /api/auth/logout
// @desc    Logout user (invalidate refresh token)
// @access  Private
router.post('/logout', async (req, res) => {
  try {
    // In a production environment, you might want to add the refresh token to a blacklist
    // For now, we'll just return a success message
    res.json({ message: 'Logout successful' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ message: 'Server error during logout' });
  }
});

// @route   GET /api/auth/me
// @desc    Get current user profile
// @access  Private
router.get('/me', authenticateToken, async (req, res) => {
  try {
    res.json({
      user: req.user.toPublicJSON()
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Server error getting profile' });
  }
});

// @route   GET /api/auth/demo
// @desc    Get demo account information
// @access  Public
router.get('/demo', (req, res) => {
  if (!isDatabaseConnected()) {
    res.json({
      message: 'Demo mode is active',
      demoAccounts: [
        {
          email: 'demo@example.com',
          password: 'demo123',
          role: 'user',
          description: 'Regular user account for testing'
        },
        {
          email: 'admin@example.com',
          password: 'admin123',
          role: 'admin',
          description: 'Admin account with full privileges'
        }
      ],
      note: 'Use these credentials to log in and explore the application'
    });
  } else {
    res.json({
      message: 'Database is connected - demo mode is not active',
      note: 'You can register new accounts or use existing database accounts'
    });
  }
});

// @route   GET /api/auth/status
// @desc    Get authentication service status
// @access  Public
router.get('/status', (req, res) => {
  res.json({
    status: 'OK',
    database: isDatabaseConnected() ? 'connected' : 'disconnected',
    mode: isDatabaseConnected() ? 'production' : 'demo',
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
