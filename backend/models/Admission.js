const mongoose = require('mongoose');

const admissionSchema = new mongoose.Schema({
  enrollmentNumber: {
    type: String,
    unique: true,
    required: true
  },
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  batch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Batch',
    required: true
  },
  admissionDate: {
    type: Date,
    default: Date.now
  },
  fees: {
    total: { type: Number, required: true },
    paid: { type: Number, default: 0 },
    pending: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    scholarship: { type: Number, default: 0 },
    feeStructureSnapshot: {
      type: { type: String, enum: ['lumpsum', 'installments'] },
      numberOfInstallments: { type: Number },
      firstInstallmentAmount: { type: Number },
      otherInstallmentAmount: { type: Number }
    }
  },
  documents: {
    photo: String,
    idProof: String,
    qualification: String,
    other: [String]
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'dropped', 'terminated'],
    default: 'active'
  },
  referralBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  referralCredit: {
    type: Number,
    default: 0
  },
  branch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Branch'
  },
  admittedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  discountApproval: {
    requested: { type: Boolean, default: false },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    approvedAt: Date,
    reason: String
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Admission', admissionSchema);
