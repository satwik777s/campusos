const express = require('express');
const User = require('../models/User');
const Notice = require('../models/Notice');
const Resource = require('../models/Resource');
const LostItem = require('../models/LostItem');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

/**
 * @route   GET /api/profile/me
 * @desc    Return logged-in user's safe profile, campus rank, summary stats,
 *          and personal activity across notices, resources, and lost & found
 * @access  Private
 */
router.get('/me', protect, async (req, res) => {
  try {
    const userId = req.user._id;

    const [aheadCount, notices, resources, lostFound] = await Promise.all([
      User.countDocuments({
        $or: [
          { karmaPoints: { $gt: req.user.karmaPoints } },
          {
            karmaPoints: req.user.karmaPoints,
            createdAt: { $lt: req.user.createdAt },
          },
        ],
      }),
      Notice.find({ postedBy: userId }).sort({ createdAt: -1 }).lean(),
      Resource.find({ uploadedBy: userId }).sort({ createdAt: -1 }).lean(),
      LostItem.find({ postedBy: userId }).sort({ createdAt: -1 }).lean(),
    ]);

    const totalUpvotesReceived = resources.reduce(
      (sum, resource) => sum + (resource.upvotes?.length || 0),
      0
    );
    const resolvedCount = lostFound.filter(
      (item) => item.status === 'Resolved'
    ).length;

    const safeUser = {
      _id: req.user._id,
      name: req.user.name,
      rollNumber: req.user.rollNumber,
      email: req.user.email,
      branch: req.user.branch,
      year: req.user.year,
      role: req.user.role,
      karmaPoints: req.user.karmaPoints,
      createdAt: req.user.createdAt,
    };

    res.json({
      user: safeUser,
      rank: aheadCount + 1,
      stats: {
        noticesCount: notices.length,
        resourcesCount: resources.length,
        totalUpvotesReceived,
        lostFoundCount: lostFound.length,
        resolvedCount,
      },
      notices,
      resources,
      lostFound,
    });
  } catch (error) {
    console.error('Fetch profile error:', error.message);
    res.status(500).json({ message: 'Server error while loading profile' });
  }
});

module.exports = router;
