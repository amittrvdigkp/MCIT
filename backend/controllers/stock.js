const { Item, StockTransaction, Vendor } = require('../models/Stock');
const AuditLog = require('../models/AuditLog');

// @desc    Create item
// @route   POST /api/stock/items
// @access  Private
const createItem = async (req, res) => {
  try {
    const { name, code, category, description, quantity, unit, minStockLevel, purchasePrice, sellingPrice, supplier, location } = req.body;

    const item = await Item.create({
      name,
      code,
      category,
      description,
      quantity,
      unit,
      minStockLevel,
      purchasePrice,
      sellingPrice,
      supplier,
      location,
      branch: req.user.branch
    });

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'create_item',
      entity: 'Item',
      entityId: item._id,
      details: { name, code },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.status(201).json({ success: true, data: item });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all items
// @route   GET /api/stock/items
// @access  Private
const getItems = async (req, res) => {
  try {
    const { category, lowStock } = req.query;
    
    let query = {};
    if (req.user.role !== 'super_admin') {
      query.branch = req.user.branch;
    }
    if (category) query.category = category;
    if (lowStock === 'true') {
      query.$expr = { $lte: ['$quantity', '$minStockLevel'] };
    }

    const items = await Item.find(query).sort({ name: 1 });

    res.json({ success: true, count: items.length, data: items });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single item
// @route   GET /api/stock/items/:id
// @access  Private
const getItemById = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id).populate('branch', 'name');

    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    res.json({ success: true, data: item });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update item
// @route   PUT /api/stock/items/:id
// @access  Private
const updateItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    Object.assign(item, req.body);
    await item.save();

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'update_item',
      entity: 'Item',
      entityId: item._id,
      details: req.body,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.json({ success: true, data: item });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete item
// @route   DELETE /api/stock/items/:id
// @access  Private
const deleteItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    await item.deleteOne();

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'delete_item',
      entity: 'Item',
      entityId: item._id,
      details: { name: item.name },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.json({ success: true, message: 'Item deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create stock transaction
// @route   POST /api/stock/transactions
// @access  Private
const createStockTransaction = async (req, res) => {
  try {
    const { item, type, quantity, referenceNumber, purchaseOrder, issuedTo, issuedFor, returnExpected, returnDate, notes } = req.body;

    const transaction = await StockTransaction.create({
      item,
      type,
      quantity,
      referenceNumber,
      purchaseOrder,
      issuedTo,
      issuedFor,
      returnExpected,
      returnDate,
      notes,
      branch: req.user.branch,
      performedBy: req.user.id
    });

    // Update item quantity
    const itemData = await Item.findById(item);
    if (itemData) {
      if (type === 'in') {
        itemData.quantity += quantity;
      } else {
        itemData.quantity -= quantity;
      }
      await itemData.save();
    }

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'create_stock_transaction',
      entity: 'StockTransaction',
      entityId: transaction._id,
      details: { type, quantity },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.status(201).json({ success: true, data: transaction });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get stock transactions
// @route   GET /api/stock/transactions
// @access  Private
const getStockTransactions = async (req, res) => {
  try {
    const { item, type, issuedTo, returned, startDate, endDate } = req.query;
    
    let query = {};
    if (req.user.role !== 'super_admin') {
      query.branch = req.user.branch;
    }
    if (item) query.item = item;
    if (type) query.type = type;
    if (issuedTo) query.issuedTo = issuedTo;
    if (returned === 'true') query.actualReturnDate = { $ne: null };
    if (returned === 'false') query.actualReturnDate = null;
    if (startDate || endDate) {
      query.transactionDate = {};
      if (startDate) query.transactionDate.$gte = new Date(startDate);
      if (endDate) query.transactionDate.$lte = new Date(endDate);
    }

    const transactions = await StockTransaction.find(query)
      .populate('item', 'name code')
      .populate('issuedTo', 'name email')
      .populate('performedBy', 'name')
      .sort({ transactionDate: -1 });

    res.json({ success: true, count: transactions.length, data: transactions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create vendor
// @route   POST /api/stock/vendors
// @access  Private
const createVendor = async (req, res) => {
  try {
    const { name, contact, email, address, gstNumber, panNumber, paymentTerms, itemsSupplied } = req.body;

    const vendor = await Vendor.create({
      name,
      contact,
      email,
      address,
      gstNumber,
      panNumber,
      paymentTerms,
      itemsSupplied,
      branch: req.user.branch
    });

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'create_vendor',
      entity: 'Vendor',
      entityId: vendor._id,
      details: { name },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.status(201).json({ success: true, data: vendor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get vendors
// @route   GET /api/stock/vendors
// @access  Private
const getVendors = async (req, res) => {
  try {
    let query = {};
    if (req.user.role !== 'super_admin') {
      query.branch = req.user.branch;
    }

    const vendors = await Vendor.find(query).sort({ name: 1 });

    res.json({ success: true, count: vendors.length, data: vendors });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update vendor
// @route   PUT /api/stock/vendors/:id
// @access  Private
const updateVendor = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.params.id);

    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Vendor not found' });
    }

    Object.assign(vendor, req.body);
    await vendor.save();

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'update_vendor',
      entity: 'Vendor',
      entityId: vendor._id,
      details: req.body,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.json({ success: true, data: vendor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Issue item to student
// @route   POST /api/stock/items/:id/issue
// @access  Private
const issueItem = async (req, res) => {
  try {
    const { issuedTo, issuedFor, quantity, returnExpected, returnDate, notes } = req.body;

    if (!issuedTo) {
      return res.status(400).json({ success: false, message: 'issuedTo (student) is required' });
    }

    const issueQty = parseInt(quantity) || 1;
    if (issueQty < 1) {
      return res.status(400).json({ success: false, message: 'Quantity must be at least 1' });
    }

    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    if (item.quantity < issueQty) {
      return res.status(400).json({ 
        success: false, 
        message: `Insufficient stock. Available: ${item.quantity}, requested: ${issueQty}` 
      });
    }

    const transaction = await StockTransaction.create({
      item: req.params.id,
      type: 'out',
      quantity: issueQty,
      issuedTo,
      issuedFor,
      returnExpected: !!returnExpected,
      returnDate: returnDate || undefined,
      notes,
      branch: req.user.branch,
      performedBy: req.user.id
    });

    item.quantity -= issueQty;
    await item.save();

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'issue_item',
      entity: 'StockTransaction',
      entityId: transaction._id,
      details: { issuedTo, quantity: issueQty },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    const populated = await StockTransaction.findById(transaction._id)
      .populate('item', 'name code')
      .populate('issuedTo', 'name email')
      .populate('performedBy', 'name');

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Return item
// @route   POST /api/stock/items/:id/return
// @access  Private
const returnItem = async (req, res) => {
  try {
    const { transactionId } = req.body;

    const transaction = await StockTransaction.findById(transactionId);
    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }

    if (transaction.actualReturnDate) {
      return res.status(400).json({ success: false, message: 'Item already returned' });
    }

    if (transaction.item.toString() !== req.params.id) {
      return res.status(400).json({ success: false, message: 'Transaction does not belong to this item' });
    }

    transaction.actualReturnDate = Date.now();
    await transaction.save();

    const item = await Item.findById(req.params.id);
    if (item) {
      item.quantity += transaction.quantity;
      await item.save();
    }

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'return_item',
      entity: 'StockTransaction',
      entityId: transaction._id,
      details: {},
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.json({ success: true, data: transaction });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get current user's stock allotments
// @route   GET /api/stock/my-allotments
// @access  Private
const getMyAllotments = async (req, res) => {
  try {
    const allotments = await StockTransaction.find({
      issuedTo: req.user.id,
      type: 'out'
    })
      .populate('item', 'name code category unit')
      .populate('performedBy', 'name')
      .sort({ transactionDate: -1 });

    res.json({ success: true, count: allotments.length, data: allotments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createItem,
  getItems,
  getItemById,
  updateItem,
  deleteItem,
  createStockTransaction,
  getStockTransactions,
  createVendor,
  getVendors,
  updateVendor,
  issueItem,
  returnItem,
  getMyAllotments
};
