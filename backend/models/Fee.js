const mongoose = require('mongoose');

const feeSchema = new mongoose.Schema({
  admission: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admission',
    required: true
  },
  receiptNumber: {
    type: String,
    unique: true,
    required: true
  },
  paymentType: {
    type: String,
    enum: ['lump_sum', 'emi', 'milestone'],
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  paymentDate: {
    type: Date,
    default: Date.now
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'card', 'upi', 'bank_transfer', 'cheque'],
    required: true
  },
  transactionId: String,
  dueDate: Date,
  lateFee: {
    type: Number,
    default: 0
  },
  penalty: {
    type: Number,
    default: 0
  },
  gracePeriodUsed: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['pending', 'paid', 'overdue', 'waived'],
    default: 'pending'
  },
  qrCode: String,
  receiptGenerated: {
    type: Boolean,
    default: false
  },
  receiptPath: String,
  concession: {
    type: Number,
    default: 0
  },
  concessionReason: String,
  concessionApprovedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  branch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Branch'
  },
  collectedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Payment schedule for EMI/Milestone
const paymentScheduleSchema = new mongoose.Schema({
  admission: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admission',
    required: true
  },
  installments: [{
    installmentNumber: Number,
    dueDate: Date,
    amount: Number,
    status: {
      type: String,
      enum: ['pending', 'paid', 'overdue'],
      default: 'pending'
    },
    paidDate: Date,
    paidAmount: Number
  }],
  totalAmount: Number,
  branch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Branch'
  }
}, {
  timestamps: true
});

const Fee = mongoose.model('Fee', feeSchema);
const PaymentSchedule = mongoose.model('PaymentSchedule', paymentScheduleSchema);

module.exports = { Fee, PaymentSchedule };
