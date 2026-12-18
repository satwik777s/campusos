const Notification = require('../models/Notification');

/**
 * Create a campus-wide or user-targeted notification without failing the caller on error.
 */
const createNotification = async ({
  user = null,
  title,
  message,
  type,
  link = '/dashboard',
}) => {
  try {
    await Notification.create({
      user,
      title,
      message,
      type,
      link,
    });
  } catch (error) {
    console.error('Notification creation failed:', error.message);
  }
};

module.exports = { createNotification };
