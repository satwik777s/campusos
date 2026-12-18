const express = require('express');
const mongoose = require('mongoose');
const Notice = require('../models/Notice');
const User = require('../models/User');
const { protect, requireCRorAdmin } = require('../middleware/authMiddleware');
const { createNotification } = require('../utils/notify');

const router = express.Router();

/**
 * @route   GET /api/notices
 * @desc    Fetch all notices sorted newest first with author details
 * @access  Private
 */
router.get('/', protect, async (req, res) => {
  try {
    const notices = await Notice.find()
      .sort({ createdAt: -1 })
      .populate('postedBy', 'name rollNumber role');

    res.json({ notices });
  } catch (error) {
    console.error('Fetch notices error:', error.message);
    res.status(500).json({ message: 'Server error while fetching notices' });
  }
});

/**
 * @route   POST /api/notices
 * @desc    Create a verified official notice (CR or Admin only) and award +5 karmaPoints
 * @access  Private (CR / Admin)
 */
router.post('/', protect, requireCRorAdmin, async (req, res) => {
  try {
    const { title, content, category, branch } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        message: 'Title and content are required',
      });
    }

    const notice = await Notice.create({
      title: title.trim(),
      content: content.trim(),
      category: category || 'General',
      isVerified: true,
      postedBy: req.user._id,
      branch: branch?.trim() || 'ALL',
    });

    const [populatedNotice, updatedUser] = await Promise.all([
      notice.populate('postedBy', 'name rollNumber role'),
      User.findByIdAndUpdate(
        req.user._id,
        { $inc: { karmaPoints: 5 } },
        { new: true }
      ).select('karmaPoints'),
    ]);

    await createNotification({
      title: `New ${notice.category} Notice`,
      message: notice.title,
      type: 'Notice',
      link: '/notices',
    });

    res.status(201).json({
      notice: populatedNotice,
      karmaPoints: updatedUser?.karmaPoints,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    console.error('Create notice error:', error.message);
    res.status(500).json({ message: 'Server error while creating notice' });
  }
});

/**
 * @route   DELETE /api/notices/:id
 * @desc    Delete a notice (author or Admin only)
 * @access  Private
 */
router.delete('/:id', protect, requireCRorAdmin, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid notice ID' });
    }

    const notice = await Notice.findById(req.params.id);
    if (!notice) {
      return res.status(404).json({ message: 'Notice not found' });
    }

    const isAuthor = notice.postedBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role?.toLowerCase() === 'admin';

    if (!isAuthor && !isAdmin) {
      return res.status(403).json({
        message: 'Forbidden: only the author or an Admin can delete this notice',
      });
    }

    await notice.deleteOne();
    res.json({ message: 'Notice deleted successfully' });
  } catch (error) {
    console.error('Delete notice error:', error.message);
    res.status(500).json({ message: 'Server error while deleting notice' });
  }
});

module.exports = router;
