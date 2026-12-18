const express = require('express');
const mongoose = require('mongoose');
const LostItem = require('../models/LostItem');
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');
const { createNotification } = require('../utils/notify');

const router = express.Router();

/**
 * @route   GET /api/lost-found
 * @desc    Fetch all Lost & Found items sorted newest first (supports type & status filters)
 * @access  Private
 */
router.get('/', protect, async (req, res) => {
  try {
    const { type, status } = req.query;
    const filter = {};

    if (type && ['Lost', 'Found'].includes(type)) {
      filter.type = type;
    }
    if (status && ['Open', 'Resolved'].includes(status)) {
      filter.status = status;
    }

    const items = await LostItem.find(filter)
      .sort({ createdAt: -1 })
      .populate('postedBy', 'name rollNumber role');

    res.json({ items });
  } catch (error) {
    console.error('Fetch lost-found error:', error.message);
    res
      .status(500)
      .json({ message: 'Server error while fetching lost & found items' });
  }
});

/**
 * @route   POST /api/lost-found
 * @desc    Create a Lost or Found post; awards +3 karmaPoints if type === "Found"
 * @access  Private
 */
router.post('/', protect, async (req, res) => {
  try {
    const { title, description, type, location, contactInfo } = req.body;

    if (!title || !description || !type || !location || !contactInfo) {
      return res.status(400).json({
        message:
          'Title, description, type, location, and contact info are required',
      });
    }

    const item = await LostItem.create({
      title: title.trim(),
      description: description.trim(),
      type,
      location: location.trim(),
      contactInfo: contactInfo.trim(),
      postedBy: req.user._id,
    });

    const populatePromise = item.populate('postedBy', 'name rollNumber role');
    const karmaPromise =
      type === 'Found'
        ? User.findByIdAndUpdate(
            req.user._id,
            { $inc: { karmaPoints: 3 } },
            { new: true }
          ).select('karmaPoints')
        : Promise.resolve(null);

    const [populatedItem, updatedUser] = await Promise.all([
      populatePromise,
      karmaPromise,
    ]);

    await createNotification({
      title: `${item.type} Item: ${item.title}`,
      message: `Location: ${item.location}`,
      type: 'LostFound',
      link: '/lost-found',
    });

    res.status(201).json({
      item: populatedItem,
      karmaPoints: updatedUser?.karmaPoints ?? req.user.karmaPoints,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    console.error('Create lost-found error:', error.message);
    res
      .status(500)
      .json({ message: 'Server error while creating lost & found item' });
  }
});

/**
 * @route   PUT /api/lost-found/:id/resolve
 * @desc    Toggle item status between Open and Resolved (CR or Admin only);
 *          awards +5 bonus karmaPoints to original author on first resolution of a Found item
 * @access  Private (CR / Admin)
 */
router.put('/:id/resolve', protect, async (req, res) => {
  try {
    if (!['cr', 'admin'].includes(req.user.role)) {
      return res.status(403).json({
        message: 'Only verified CRs or Admins can mark items as resolved.',
      });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid item ID' });
    }

    const item = await LostItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    const isAuthor = item.postedBy.toString() === req.user._id.toString();

    const nextStatus = item.status === 'Open' ? 'Resolved' : 'Open';
    item.status = nextStatus;

    let updatedAuthor = null;
    if (
      nextStatus === 'Resolved' &&
      item.type === 'Found' &&
      !item.resolveBonusAwarded
    ) {
      item.resolveBonusAwarded = true;
      updatedAuthor = await User.findByIdAndUpdate(
        item.postedBy,
        { $inc: { karmaPoints: 5 } },
        { new: true }
      ).select('karmaPoints');
    }

    await item.save();
    const populatedItem = await item.populate(
      'postedBy',
      'name rollNumber role'
    );

    res.json({
      item: populatedItem,
      karmaPoints: isAuthor ? updatedAuthor?.karmaPoints : undefined,
    });
  } catch (error) {
    console.error('Resolve lost-found error:', error.message);
    res
      .status(500)
      .json({ message: 'Server error while updating item status' });
  }
});

/**
 * @route   DELETE /api/lost-found/:id
 * @desc    Delete a Lost & Found post (author or Admin only)
 * @access  Private
 */
router.delete('/:id', protect, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid item ID' });
    }

    const item = await LostItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    const isAuthor = item.postedBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isAuthor && !isAdmin) {
      return res.status(403).json({
        message: 'Forbidden: only the author or an Admin can delete this post',
      });
    }

    await item.deleteOne();
    res.json({ message: 'Item deleted successfully' });
  } catch (error) {
    console.error('Delete lost-found error:', error.message);
    res.status(500).json({ message: 'Server error while deleting item' });
  }
});

module.exports = router;
