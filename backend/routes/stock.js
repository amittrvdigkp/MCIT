const express = require('express');
const router = express.Router();
const {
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
  returnItem
} = require('../controllers/stock');
const { protect, authorize } = require('../middleware/auth');

// Item routes
router.route('/items')
  .post(protect, authorize('branch_admin', 'super_admin'), createItem)
  .get(protect, getItems);

router.route('/items/:id')
  .get(protect, getItemById)
  .put(protect, authorize('branch_admin', 'super_admin'), updateItem)
  .delete(protect, authorize('super_admin'), deleteItem);

// Stock transaction routes
router.route('/transactions')
  .post(protect, authorize('branch_admin', 'super_admin'), createStockTransaction)
  .get(protect, getStockTransactions);

// Vendor routes
router.route('/vendors')
  .post(protect, authorize('branch_admin', 'super_admin'), createVendor)
  .get(protect, getVendors);

router.route('/vendors/:id')
  .put(protect, authorize('branch_admin', 'super_admin'), updateVendor);

// Item issue/return
router.post('/items/:id/issue', protect, authorize('branch_admin', 'super_admin'), issueItem);
router.post('/items/:id/return', protect, authorize('branch_admin', 'super_admin'), returnItem);

module.exports = router;
