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
  returnItem,
  getMyAllotments
} = require('../controllers/stock');
const { protect, requirePermission } = require('../middleware/auth');
const { PERMISSIONS } = require('../config/permissions');

// Item routes
router.route('/items')
  .post(protect, requirePermission(PERMISSIONS.STOCK_CREATE), createItem)
  .get(protect, requirePermission(PERMISSIONS.STOCK_VIEW), getItems);

router.route('/items/:id')
  .get(protect, requirePermission(PERMISSIONS.STOCK_VIEW), getItemById)
  .put(protect, requirePermission(PERMISSIONS.STOCK_UPDATE), updateItem)
  .delete(protect, requirePermission(PERMISSIONS.STOCK_DELETE), deleteItem);

// Stock transaction routes
router.route('/transactions')
  .post(protect, requirePermission(PERMISSIONS.STOCK_CREATE), createStockTransaction)
  .get(protect, requirePermission(PERMISSIONS.STOCK_VIEW), getStockTransactions);

// Vendor routes
router.route('/vendors')
  .post(protect, requirePermission(PERMISSIONS.STOCK_CREATE), createVendor)
  .get(protect, requirePermission(PERMISSIONS.STOCK_VIEW), getVendors);

router.route('/vendors/:id')
  .put(protect, requirePermission(PERMISSIONS.STOCK_UPDATE), updateVendor);

// Item issue/return
router.post('/items/:id/issue', protect, requirePermission(PERMISSIONS.STOCK_UPDATE), issueItem);
router.post('/items/:id/return', protect, requirePermission(PERMISSIONS.STOCK_UPDATE), returnItem);

// Current user's allotments (students can view their own issued items)
router.get('/my-allotments', protect, getMyAllotments);

module.exports = router;
