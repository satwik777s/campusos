const express = require('express');
const mongoose = require('mongoose');
const Comment = require('../models/Comment');
const Notice = require('../models/Notice');
const Resource = require('../models/Resource');
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

const TARGET_MODELS = {
  Notice,
  Resource,
};

/**
 * @route   GET /api/comments/:targetType/:targetId
 * @desc    Return all comments for a Notice or Resource sorted by createdAt ascending
 * @access  Private
 */
router.get('/:targetType/:targetId', protect, async (req, res) => {
  try {
    const { targetType, targetId } = req.params;

    if (!TARGET_MODELS[targetType]) {
      return res.status(400).json({ message: 'Invalid target type' });
    }
    if (!mongoose.Types.ObjectId.isValid(targetId)) {
      return res.status(400).json({ message: 'Invalid target ID' });
    }

    const comments = await Comment.find({ targetType, targetId })
      .sort({ createdAt: 1 })
      .populate('author', 'name role');

    res.json({ comments });
  } catch (error) {
    console.error('Fetch comments error:', error.message);
    res.status(500).json({ message: 'Server error while fetching comments' });
  }
});

/**
 * @route   POST /api/comments
 * @desc    Create a comment on a Notice or Resource and award +1 karmaPoints
 * @access  Private
 */
router.post('/', protect, async (req, res) => {
  try {
    const { targetType, targetId, text } = req.body;

    const TargetModel = TARGET_MODELS[targetType];
    if (!TargetModel) {
      return res.status(400).json({ message: 'Invalid target type' });
    }
    if (!mongoose.Types.ObjectId.isValid(targetId)) {
      return res.status(400).json({ message: 'Invalid target ID' });
    }
    if (!text || !text.trim()) {
      return res.status(400).json({ message: 'Comment text is required' });
    }

    const targetExists = await TargetModel.exists({ _id: targetId });
    if (!targetExists) {
      return res.status(404).json({ message: `${targetType} not found` });
    }

    const comment = await Comment.create({
      targetType,
      targetId,
      author: req.user._id,
      text: text.trim(),
    });

    const [populatedComment, updatedUser] = await Promise.all([
      comment.populate('author', 'name role'),
      User.findByIdAndUpdate(
        req.user._id,
        { $inc: { karmaPoints: 1 } },
        { new: true }
      ).select('karmaPoints'),
    ]);

    res.status(201).json({
      comment: populatedComment,
      karmaPoints: updatedUser?.karmaPoints,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    console.error('Create comment error:', error.message);
    res.status(500).json({ message: 'Server error while posting comment' });
  }
});

/**
 * @route   DELETE /api/comments/:id
 * @desc    Delete a comment (author or Admin only)
 * @access  Private
 */
router.delete('/:id', protect, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid comment ID' });
    }

    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    const isAuthor = comment.author.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isAuthor && !isAdmin) {
      return res.status(403).json({
        message:
          'Forbidden: only the author or an Admin can delete this comment',
      });
    }

    await comment.deleteOne();
    res.json({ message: 'Comment deleted successfully' });
  } catch (error) {
    console.error('Delete comment error:', error.message);
    res.status(500).json({ message: 'Server error while deleting comment' });
  }
});

module.exports = router;
