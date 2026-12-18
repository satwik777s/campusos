const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

/**
 * Generate a signed JWT token for the given user ID.
 */
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
};

/**
 * Return a safe public representation of a user document (never exposes password).
 */
const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  rollNumber: user.rollNumber,
  branch: user.branch,
  year: user.year,
  role: user.role,
  karmaPoints: user.karmaPoints,
  createdAt: user.createdAt,
});

/**
 * @route   POST /api/auth/register
 * @desc    Register a new student with 10 starter karmaPoints and return JWT
 * @access  Public
 */
router.post('/register', async (req, res) => {
  try {
    const { name, email, rollNumber, branch, year, password } = req.body;

    if (!name || !email || !rollNumber || !password) {
      return res.status(400).json({
        message: 'Name, email, roll number, and password are required',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedRoll = rollNumber.trim().toUpperCase();

    const existingUser = await User.findOne({
      $or: [{ email: normalizedEmail }, { rollNumber: normalizedRoll }],
    });

    if (existingUser) {
      return res.status(400).json({
        message: 'A student with this email or roll number already exists',
      });
    }

    // Hash password before saving
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      rollNumber: normalizedRoll,
      branch: branch?.trim() || 'CSE',
      year: year?.trim() || '3-2',
      password: hashedPassword,
      karmaPoints: 10,
    });

    res.status(201).json({
      token: generateToken(user._id),
      user: formatUser(user),
    });
  } catch (error) {
    console.error('Register error:', error.message);
    res.status(500).json({ message: 'Server error during registration' });
  }
});

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate student by email & password and return JWT
 * @access  Public
 */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required',
      });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({
      token: generateToken(user._id),
      user: formatUser(user),
    });
  } catch (error) {
    console.error('Login error:', error.message);
    res.status(500).json({ message: 'Server error during login' });
  }
});

/**
 * @route   GET /api/auth/me
 * @desc    Get the currently authenticated student's profile & karmaPoints
 * @access  Private
 */
router.get('/me', protect, (req, res) => {
  res.json({ user: formatUser(req.user) });
});

module.exports = router;
