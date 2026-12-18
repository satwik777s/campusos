const express = require('express');
const mongoose = require('mongoose');
const Event = require('../models/Event');
const User = require('../models/User');
const { protect, requireCRorAdmin } = require('../middleware/authMiddleware');
const { createNotification } = require('../utils/notify');

const router = express.Router();

const sanitizeEvent = (eventDoc) => {
  const obj = eventDoc.toObject ? eventDoc.toObject() : { ...eventDoc };
  delete obj.awardedRsvpUsers;
  return obj;
};

/**
 * @route   GET /api/events
 * @desc    Return all events sorted by date ascending, populating organizer details
 * @access  Private
 */
router.get('/', protect, async (req, res) => {
  try {
    const events = await Event.find()
      .select('-awardedRsvpUsers')
      .sort({ date: 1 })
      .populate('organizer', 'name role');

    res.json({ events });
  } catch (error) {
    console.error('Fetch events error:', error.message);
    res.status(500).json({ message: 'Server error while fetching events' });
  }
});

/**
 * @route   POST /api/events
 * @desc    Create a new campus event (CR or Admin only) and award +5 karmaPoints to the organizer
 * @access  Private (CR / Admin)
 */
router.post('/', protect, requireCRorAdmin, async (req, res) => {
  try {
    const { title, description, category, date, venue, registrationLink } =
      req.body;

    if (!title || !description || !date || !venue) {
      return res.status(400).json({
        message: 'Title, description, date, and venue are required',
      });
    }

    const event = await Event.create({
      title: title.trim(),
      description: description.trim(),
      category: category || 'Hackathon',
      date,
      venue: venue.trim(),
      registrationLink: registrationLink?.trim() || '',
      organizer: req.user._id,
    });

    const [populatedEvent, updatedUser] = await Promise.all([
      event.populate('organizer', 'name role'),
      User.findByIdAndUpdate(
        req.user._id,
        { $inc: { karmaPoints: 5 } },
        { new: true }
      ).select('karmaPoints'),
    ]);

    await createNotification({
      title: `New ${event.category}: ${event.title}`,
      message: `Venue: ${event.venue}`,
      type: 'Event',
      link: '/events',
    });

    res.status(201).json({
      event: sanitizeEvent(populatedEvent),
      karmaPoints: updatedUser?.karmaPoints,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    console.error('Create event error:', error.message);
    res.status(500).json({ message: 'Server error while creating event' });
  }
});

/**
 * @route   PUT /api/events/:id/rsvp
 * @desc    Toggle user's RSVP on an event; award +2 karmaPoints on first RSVP
 * @access  Private
 */
router.put('/:id/rsvp', protect, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid event ID' });
    }

    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const userId = req.user._id.toString();
    const alreadyRsvped = event.rsvps.some((id) => id.toString() === userId);

    if (alreadyRsvped) {
      event.rsvps = event.rsvps.filter((id) => id.toString() !== userId);
    } else {
      event.rsvps.push(req.user._id);
    }

    let updatedUser = null;
    const alreadyAwarded = event.awardedRsvpUsers.some(
      (id) => id.toString() === userId
    );

    if (!alreadyRsvped && !alreadyAwarded) {
      event.awardedRsvpUsers.push(req.user._id);
      updatedUser = await User.findByIdAndUpdate(
        req.user._id,
        { $inc: { karmaPoints: 2 } },
        { new: true }
      ).select('karmaPoints');
    }

    await event.save();
    const populatedEvent = await event.populate('organizer', 'name role');

    res.json({
      event: sanitizeEvent(populatedEvent),
      rsvpCount: event.rsvps.length,
      isGoing: !alreadyRsvped,
      karmaPoints: updatedUser?.karmaPoints,
    });
  } catch (error) {
    console.error('RSVP event error:', error.message);
    res.status(500).json({ message: 'Server error while updating RSVP' });
  }
});

/**
 * @route   DELETE /api/events/:id
 * @desc    Delete an event (CR organizer or Admin only)
 * @access  Private (CR / Admin)
 */
router.delete('/:id', protect, requireCRorAdmin, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid event ID' });
    }

    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const isOrganizer = event.organizer.toString() === req.user._id.toString();
    const isAdmin = req.user.role?.toLowerCase() === 'admin';

    if (!isOrganizer && !isAdmin) {
      return res.status(403).json({
        message:
          'Forbidden: only the organizer or an Admin can delete this event',
      });
    }

    await event.deleteOne();
    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    console.error('Delete event error:', error.message);
    res.status(500).json({ message: 'Server error while deleting event' });
  }
});

module.exports = router;
