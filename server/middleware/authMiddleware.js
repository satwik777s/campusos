const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Middleware to protect routes using Bearer JWT authentication.
 * Verifies the token and attaches the user (excluding password) to req.user.
 */
const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorized, token missing' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(401).json({ message: 'Not authorized, user not found' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Not authorized, invalid token' });
  }
};

/**
 * Middleware to restrict routes to verified CRs and Admins (case-insensitive).
 */
const requireCRorAdmin = (req, res, next) => {
  const role = req.user?.role?.toLowerCase();
  if (!['cr', 'admin'].includes(role)) {
    return res.status(403).json({
      message: 'Only Admins and CRs are allowed to perform this action.',
    });
  }
  next();
};

module.exports = { protect, requireCRorAdmin };
