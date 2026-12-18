const express = require('express');
const mongoose = require('mongoose');
const Placement = require('../models/Placement');
const User = require('../models/User');
const { protect, requireCRorAdmin } = require('../middleware/authMiddleware');
const { createNotification } = require('../utils/notify');

const router = express.Router();

/**
 * @route   GET /api/placements
 * @desc    Return all placement drives sorted by driveDate ascending
 * @access  Private
 */
router.get('/', protect, async (req, res) => {
  try {
    const placements = await Placement.find()
      .sort({ driveDate: 1 })
      .populate('verifiedBy', 'name role');

    res.json({ placements });
  } catch (error) {
    console.error('Fetch placements error:', error.message);
    res
      .status(500)
      .json({ message: 'Server error while fetching placement drives' });
  }
});

/**
 * @route   POST /api/placements
 * @desc    Create a verified placement drive (CR/Admin only) and award +5 karmaPoints
 * @access  Private (CR / Admin)
 */
router.post('/', protect, requireCRorAdmin, async (req, res) => {
  try {
    const {
      companyName,
      role,
      packageCTC,
      eligibility,
      driveDate,
      deadline,
      applyLink,
      status,
    } = req.body;

    if (
      !companyName ||
      !role ||
      !packageCTC ||
      !driveDate ||
      !deadline ||
      !applyLink
    ) {
      return res.status(400).json({
        message:
          'Company name, role, package CTC, drive date, deadline, and apply link are required',
      });
    }

    const placement = await Placement.create({
      companyName: companyName.trim(),
      role: role.trim(),
      packageCTC: packageCTC.trim(),
      eligibility: eligibility?.trim() || 'Open to eligible students',
      driveDate,
      deadline,
      applyLink: applyLink.trim(),
      status: status || 'Upcoming',
      verifiedBy: req.user._id,
    });

    const [populatedPlacement, updatedUser] = await Promise.all([
      placement.populate('verifiedBy', 'name role'),
      User.findByIdAndUpdate(
        req.user._id,
        { $inc: { karmaPoints: 5 } },
        { new: true }
      ).select('karmaPoints'),
    ]);

    await createNotification({
      title: `New Drive: ${placement.companyName}`,
      message: `${placement.role} (${placement.packageCTC})`,
      type: 'Placement',
      link: '/placements',
    });

    res.status(201).json({
      placement: populatedPlacement,
      karmaPoints: updatedUser?.karmaPoints,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    console.error('Create placement error:', error.message);
    res
      .status(500)
      .json({ message: 'Server error while creating placement drive' });
  }
});

/**
 * @route   DELETE /api/placements/:id
 * @desc    Delete a placement drive (CR/Admin or creator only)
 * @access  Private
 */
router.delete('/:id', protect, requireCRorAdmin, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid placement ID' });
    }

    const placement = await Placement.findById(req.params.id);
    if (!placement) {
      return res.status(404).json({ message: 'Placement drive not found' });
    }

    await placement.deleteOne();
    res.json({ message: 'Placement drive deleted successfully' });
  } catch (error) {
    console.error('Delete placement error:', error.message);
    res
      .status(500)
      .json({ message: 'Server error while deleting placement drive' });
  }
});

module.exports = router;
