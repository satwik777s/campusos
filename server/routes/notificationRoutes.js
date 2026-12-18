const express = require('express');
const mongoose = require('mongoose');
const Notification = require('../models/Notification');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

const visibleFilter = (userId) => ({
  $or: [{ user: userId }, { user: null }, { user: { $exists: false } }],
});

/**
 * @route   GET /api/notifications
 * @desc    Fetch latest 20 global or user-specific notifications with isRead and unreadCount
 * @access  Private
 */
router.get('/', protect, async (req, res) => {
  try {
    const userId = req.user._id.toString();

    const notifications = await Notification.find(visibleFilter(req.user._id))
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    const formatted = notifications.map((notif) => {
      const isRead = (notif.readBy || []).some(
        (id) => id.toString() === userId
      );
      return {
        _id: notif._id,
        title: notif.title,
        message: notif.message,
        type: notif.type,
        link: notif.link,
        isRead,
        createdAt: notif.createdAt,
      };
    });

    const unreadCount = formatted.filter((n) => !n.isRead).length;

    res.json({
      notifications: formatted,
      unreadCount,
    });
  } catch (error) {
    console.error('Fetch notifications error:', error.message);
    res
      .status(500)
      .json({ message: 'Server error while fetching notifications' });
  }
});

/**
 * @route   PUT /api/notifications/read-all
 * @desc    Mark all visible notifications as read for the logged-in user
 * @access  Private
 */
router.put('/read-all', protect, async (req, res) => {
  try {
    await Notification.updateMany(
      {
        ...visibleFilter(req.user._id),
        readBy: { $ne: req.user._id },
      },
      { $addToSet: { readBy: req.user._id } }
    );

    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Mark all notifications read error:', error.message);
    res
      .status(500)
      .json({ message: 'Server error while marking notifications as read' });
  }
});

/**
 * @route   PUT /api/notifications/:id/read
 * @desc    Mark a single notification as read for the logged-in user
 * @access  Private
 */
router.put('/:id/read', protect, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid notification ID' });
    }

    const notification = await Notification.findOneAndUpdate(
      {
        _id: req.params.id,
        ...visibleFilter(req.user._id),
      },
      { $addToSet: { readBy: req.user._id } },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    res.json({ message: 'Notification marked as read' });
  } catch (error) {
    console.error('Mark notification read error:', error.message);
    res
      .status(500)
      .json({ message: 'Server error while marking notification as read' });
  }
});

module.exports = router;
