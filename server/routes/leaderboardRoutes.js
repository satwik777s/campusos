const express = require('express');
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * @route   GET /api/leaderboard
 * @desc    Return top 50 students ranked by karmaPoints descending (createdAt ascending tie-breaker),
 *          plus the logged-in user's exact rank and karmaPoints under the active filters
 * @access  Private
 */
router.get('/', protect, async (req, res) => {
  try {
    const { branch, year } = req.query;
    const filter = {};

    const cleanBranch = branch?.trim();
    const cleanYear = year?.trim();

    let branchRegex = null;
    if (cleanBranch && cleanBranch.toUpperCase() !== 'ALL') {
      branchRegex = new RegExp(`^${escapeRegex(cleanBranch)}$`, 'i');
      filter.branch = branchRegex;
    }

    if (cleanYear && cleanYear.toUpperCase() !== 'ALL') {
      filter.year = cleanYear;
    }

    const leaderboard = await User.find(filter)
      .select('_id name rollNumber branch year role karmaPoints')
      .sort({ karmaPoints: -1, createdAt: 1 })
      .limit(50)
      .lean();

    const matchesBranch =
      !branchRegex || branchRegex.test(req.user.branch || '');
    const matchesYear = !filter.year || req.user.year === filter.year;

    let myRank = null;
    if (matchesBranch && matchesYear) {
      const aheadCount = await User.countDocuments({
        ...filter,
        $or: [
          { karmaPoints: { $gt: req.user.karmaPoints } },
          {
            karmaPoints: req.user.karmaPoints,
            createdAt: { $lt: req.user.createdAt },
          },
        ],
      });
      myRank = aheadCount + 1;
    }

    res.json({
      leaderboard,
      myRank,
      myKarma: req.user.karmaPoints,
    });
  } catch (error) {
    console.error('Fetch leaderboard error:', error.message);
    res
      .status(500)
      .json({ message: 'Server error while fetching leaderboard' });
  }
});

module.exports = router;
