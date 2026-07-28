const mongoose = require('mongoose');

const branchSchema = new mongoose.Schema({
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
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: { type: String, default: 'India' }
  },
  phone: String,
  email: String,
  logo: String,
  isActive: {
    type: Boolean,
    default: true
  },
  settings: {
    instituteName: String,
    gstNumber: String,
    panNumber: String
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Branch', branchSchema);
