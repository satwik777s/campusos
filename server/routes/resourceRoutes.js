const express = require('express');
const mongoose = require('mongoose');
const Resource = require('../models/Resource');
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

/**
 * @route   GET /api/resources
 * @desc    Fetch all study resources sorted newest first (supports subject & resourceType filters)
 * @access  Private
 */
router.get('/', protect, async (req, res) => {
  try {
    const { subject, resourceType } = req.query;
    const filter = {};

    if (subject && subject.trim()) {
      filter.subject = { $regex: subject.trim(), $options: 'i' };
    }
    if (resourceType && resourceType !== 'All') {
      filter.resourceType = resourceType;
    }

    const resources = await Resource.find(filter)
      .sort({ createdAt: -1 })
      .populate('uploadedBy', 'name rollNumber role');

    res.json({ resources });
  } catch (error) {
    console.error('Fetch resources error:', error.message);
    res.status(500).json({ message: 'Server error while fetching resources' });
  }
});

/**
 * @route   POST /api/resources
 * @desc    Share a new study resource and award +5 karmaPoints to the uploader
 * @access  Private
 */
router.post('/', protect, async (req, res) => {
  try {
    const { title, subject, description, link, resourceType, branch, year } =
      req.body;

    if (!title || !subject || !link) {
      return res.status(400).json({
        message: 'Title, subject, and link are required',
      });
    }

    const resource = await Resource.create({
      title: title.trim(),
      subject: subject.trim(),
      description: description?.trim() || '',
      link: link.trim(),
      resourceType: resourceType || 'Notes',
      branch: branch?.trim() || req.user.branch || 'CSE',
      year: year?.trim() || req.user.year || '3-2',
      uploadedBy: req.user._id,
    });

    const [populatedResource, updatedUser] = await Promise.all([
      resource.populate('uploadedBy', 'name rollNumber role'),
      User.findByIdAndUpdate(
        req.user._id,
        { $inc: { karmaPoints: 5 } },
        { new: true }
      ).select('karmaPoints'),
    ]);

    res.status(201).json({
      resource: populatedResource,
      karmaPoints: updatedUser?.karmaPoints,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    console.error('Create resource error:', error.message);
    res.status(500).json({ message: 'Server error while sharing resource' });
  }
});

/**
 * @route   PUT /api/resources/:id/upvote
 * @desc    Toggle user's upvote on a resource; award +2 karmaPoints to author on new upvote
 * @access  Private
 */
router.put('/:id/upvote', protect, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid resource ID' });
    }

    const resource = await Resource.findById(req.params.id);
    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    const userId = req.user._id.toString();
    const alreadyUpvoted = resource.upvotes.some(
      (id) => id.toString() === userId
    );

    if (alreadyUpvoted) {
      resource.upvotes = resource.upvotes.filter(
        (id) => id.toString() !== userId
      );
    } else {
      resource.upvotes.push(req.user._id);
    }

    await resource.save();

    // Award +2 karma to the resource author only on a new upvote from another student
    if (!alreadyUpvoted && resource.uploadedBy.toString() !== userId) {
      await User.findByIdAndUpdate(resource.uploadedBy, {
        $inc: { karmaPoints: 2 },
      });
    }

    const populatedResource = await resource.populate(
      'uploadedBy',
      'name rollNumber role'
    );

    res.json({
      resource: populatedResource,
      upvoted: !alreadyUpvoted,
    });
  } catch (error) {
    console.error('Upvote resource error:', error.message);
    res.status(500).json({ message: 'Server error while updating upvote' });
  }
});

/**
 * @route   DELETE /api/resources/:id
 * @desc    Delete a resource (author or Admin only)
 * @access  Private
 */
router.delete('/:id', protect, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid resource ID' });
    }

    const resource = await Resource.findById(req.params.id);
    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    const isAuthor = resource.uploadedBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isAuthor && !isAdmin) {
      return res.status(403).json({
        message:
          'Forbidden: only the author or an Admin can delete this resource',
      });
    }

    await resource.deleteOne();
    res.json({ message: 'Resource deleted successfully' });
  } catch (error) {
    console.error('Delete resource error:', error.message);
    res.status(500).json({ message: 'Server error while deleting resource' });
  }
});

module.exports = router;
