const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true
  },
  code: {
    type: String,
    required: true,
    unique: true
  },
  description: String,
  duration: {
    value: { type: Number, required: true },
    unit: { type: String, enum: ['days', 'weeks', 'months'], default: 'months' }
  },
  fees: {
    actual: { type: Number, required: true },
    discounted: Number,
    currency: { type: String, default: 'INR' },
    feeStructure: {
      type: { type: String, enum: ['lumpsum', 'installments'], default: 'lumpsum' },
      numberOfInstallments: { type: Number, default: 1 },
      firstInstallmentAmount: { type: Number },
      otherInstallmentAmount: { type: Number }
    }
  },
  syllabus: [{
    module: String,
    topics: [String],
    duration: String
  }],
  eligibility: [String],
  certificationType: {
    type: String,
    enum: ['certificate', 'diploma', 'degree', 'none'],
    default: 'certificate'
  },
  category: {
    type: String,
    enum: ['programming', 'design', 'hardware', 'networking', 'data_science', 'cloud', 'other']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  branch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Branch'
  },
  prerequisites: [String],
  careerOpportunities: [String]
}, {
  timestamps: true
});

module.exports = mongoose.model('Course', courseSchema);
