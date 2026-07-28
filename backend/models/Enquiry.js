const mongoose = require('mongoose');

const enquirySchema = new mongoose.Schema({
  enquiryNumber: {
    type: String,
    unique: true,
    required: true
  },
  name: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: true
  },
  email: {
    type: String,
    lowercase: true
  },
  courseInterest: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  source: {
    type: String,
    enum: ['walk_in', 'advertisement', 'referral', 'website', 'social_media', 'other'],
    default: 'walk_in'
  },
  referralBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student'
  },
  status: {
    type: String,
    enum: ['new', 'contacted', 'demo_scheduled', 'converted', 'lost'],
    default: 'new'
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  followUpDate: Date,
  demoScheduledDate: Date,
  notes: String,
  lostReason: String,
  convertedToAdmission: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admission'
  },
  branch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Branch'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Index for duplicate detection
enquirySchema.index({ phone: 1, email: 1 });

module.exports = mongoose.model('Enquiry', enquirySchema);
