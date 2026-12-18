const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  targetType: {
    type: String,
    enum: ['Notice', 'Resource'],
    required: [true, 'Target type is required'],
  },
  targetId: {
    type: mongoose.Schema.Types.ObjectId,
    required: [true, 'Target ID is required'],
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  text: {
    type: String,
    required: [true, 'Comment text is required'],
    trim: true,
    maxlength: [500, 'Comment cannot exceed 500 characters'],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

commentSchema.index({ targetType: 1, targetId: 1, createdAt: 1 });

module.exports = mongoose.model('Comment', commentSchema);
