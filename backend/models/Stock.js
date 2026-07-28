const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  code: {
    type: String,
    required: true,
    unique: true
  },
  category: {
    type: String,
    enum: ['books', 'stationery', 'lab_equipment', 'certificates', 'id_cards', 'other'],
    required: true
  },
  description: String,
  quantity: {
    type: Number,
    required: true,
    default: 0
  },
  unit: {
    type: String,
    default: 'pcs'
  },
  minStockLevel: {
    type: Number,
    default: 10
  },
  purchasePrice: Number,
  sellingPrice: Number,
  supplier: {
    name: String,
    contact: String,
    email: String,
    address: String
  },
  location: String,
  isActive: {
    type: Boolean,
    default: true
  },
  branch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Branch'
  }
}, {
  timestamps: true
});

const stockTransactionSchema = new mongoose.Schema({
  item: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Item',
    required: true
  },
  type: {
    type: String,
    enum: ['in', 'out'],
    required: true
  },
  quantity: {
    type: Number,
    required: true
  },
  transactionDate: {
    type: Date,
    default: Date.now
  },
  referenceNumber: String,
  purchaseOrder: String,
  issuedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  issuedFor: String,
  returnExpected: {
    type: Boolean,
    default: false
  },
  returnDate: Date,
  actualReturnDate: Date,
  notes: String,
  branch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Branch'
  },
  performedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

const vendorSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  contact: String,
  email: String,
  address: String,
  gstNumber: String,
  panNumber: String,
  paymentTerms: String,
  itemsSupplied: [String],
  totalPurchase: {
    type: Number,
    default: 0
  },
  totalPaid: {
    type: Number,
    default: 0
  },
  balance: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
  branch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Branch'
  }
}, {
  timestamps: true
});

const Item = mongoose.model('Item', itemSchema);
const StockTransaction = mongoose.model('StockTransaction', stockTransactionSchema);
const Vendor = mongoose.model('Vendor', vendorSchema);

module.exports = { Item, StockTransaction, Vendor };
