const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Resource title is required'],
      trim: true,
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    link: {
      type: String,
      required: [true, 'Resource link is required'],
      trim: true,
    },
    resourceType: {
      type: String,
      enum: ['Notes', 'PPT', 'PYQ', 'Lab Record', 'Cheat Sheet'],
      default: 'Notes',
    },
    branch: {
      type: String,
      default: 'CSE',
      trim: true,
    },
    year: {
      type: String,
      default: '3-2',
      trim: true,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    upvotes: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
      ],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Resource', resourceSchema);
