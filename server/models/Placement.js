const mongoose = require('mongoose');

const placementSchema = new mongoose.Schema({
  companyName: {
    type: String,
    required: [true, 'Company name is required'],
    trim: true,
  },
  role: {
    type: String,
    required: [true, 'Job role is required'],
    trim: true,
  },
  packageCTC: {
    type: String,
    required: [true, 'Package / CTC is required'],
    trim: true,
  },
  eligibility: {
    type: String,
    trim: true,
    default: 'Open to eligible students',
  },
  driveDate: {
    type: Date,
    required: [true, 'Drive date is required'],
  },
  deadline: {
    type: Date,
    required: [true, 'Application deadline is required'],
  },
  applyLink: {
    type: String,
    required: [true, 'Application link is required'],
    trim: true,
  },
  status: {
    type: String,
    enum: ['Upcoming', 'Ongoing', 'Closed'],
    default: 'Upcoming',
  },
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Placement', placementSchema);
