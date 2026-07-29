const mongoose = require('mongoose');

const certificateSchema = new mongoose.Schema({
  certificateNumber: {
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
    ref: 'Course',
    required: true
  },
  batch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Batch'
  },
  issueDate: {
    type: Date,
    default: Date.now
  },
  completionDate: Date,
  grade: String,
  percentage: Number,
  template: {
    type: String,
    default: 'default'
  },
  photo: String,
  qrCode: String,
  verificationUrl: String,
  status: {
    type: String,
    enum: ['issued', 'reprinted', 'cancelled'],
    default: 'issued'
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  reprintRequested: {
    type: Boolean,
    default: false
  },
  reprintReason: String,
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

const marksheetSchema = new mongoose.Schema({
  marksheetNumber: {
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
    ref: 'Course',
    required: true
  },
  subjects: [{
    name: String,
    marksObtained: Number,
    maxMarks: Number,
    grade: String
  }],
  totalMarks: Number,
  obtainedMarks: Number,
  percentage: Number,
  overallGrade: String,
  issueDate: {
    type: Date,
    default: Date.now
  },
  issuedDate: Date,
  status: {
    type: String,
    enum: ['pending', 'issued', 'reprinted', 'cancelled'],
    default: 'pending'
  },
  template: {
    type: String,
    default: 'default'
  },
  qrCode: String,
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

const Certificate = mongoose.model('Certificate', certificateSchema);
const Marksheet = mongoose.model('Marksheet', marksheetSchema);

module.exports = { Certificate, Marksheet };
