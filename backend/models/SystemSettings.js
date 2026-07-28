const mongoose = require('mongoose');

const systemSettingsSchema = new mongoose.Schema({
  institute: {
    name: { type: String, required: true },
    logo: String,
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: { type: String, default: 'India' }
    },
    phone: String,
    email: String,
    website: String,
    gstNumber: String,
    panNumber: String
  },
  fee: {
    lateFeePercentage: { type: Number, default: 5 },
    gracePeriodDays: { type: Number, default: 7 },
    defaultPaymentType: { type: String, enum: ['lump_sum', 'emi', 'milestone'], default: 'lump_sum' }
  },
  notifications: {
    emailEnabled: { type: Boolean, default: true },
    smsEnabled: { type: Boolean, default: false },
    followUpReminderDays: { type: Number, default: 3 },
    feeReminderDays: { type: Number, default: 7 },
    renewalReminderDays: { type: Number, default: 30 }
  },
  templates: {
    email: {
      admissionConfirmation: String,
      feeReceipt: String,
      followUpReminder: String
    },
    sms: {
      admissionConfirmation: String,
      feeReminder: String
    }
  },
  backup: {
    lastBackupDate: Date,
    autoBackupEnabled: { type: Boolean, default: true },
    backupFrequency: { type: String, enum: ['daily', 'weekly', 'monthly'], default: 'daily' }
  },
  branch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Branch'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('SystemSettings', systemSettingsSchema);
