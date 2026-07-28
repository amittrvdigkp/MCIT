const mongoose = require('mongoose');

const idCardSchema = new mongoose.Schema({
  cardNumber: {
    type: String,
    unique: true,
    required: true
  },
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  admission: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admission',
    required: true
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course'
  },
  batch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Batch'
  },
  issueDate: {
    type: Date,
    default: Date.now
  },
  expiryDate: Date,
  template: {
    type: String,
    default: 'default'
  },
  photo: String,
  qrCode: String,
  barcode: String,
  fields: {
    bloodGroup: String,
    emergencyContact: String,
    address: String
  },
  status: {
    type: String,
    enum: ['active', 'expired', 'lost', 'replaced', 'cancelled'],
    default: 'active'
  },
  renewalReminderSent: {
    type: Boolean,
    default: false
  },
  lostReportedDate: Date,
  replacementCard: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'IDCard'
  },
  branch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Branch'
  },
  issuedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('IDCard', idCardSchema);
