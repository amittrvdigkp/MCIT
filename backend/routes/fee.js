const express = require('express');
const router = express.Router();
const {
  createFeePayment,
  getFeePayments,
  getFeePaymentById,
  createPaymentSchedule,
  getPaymentSchedules,
  updatePaymentSchedule,
  requestConcession,
  approveConcession,
  generateFeeReceiptPDF
} = require('../controllers/fee');
const { protect, requirePermission } = require('../middleware/auth');
const { PERMISSIONS } = require('../config/permissions');

router.route('/payments')
  .post(protect, requirePermission(PERMISSIONS.FEES_CREATE), createFeePayment)
  .get(protect, requirePermission(PERMISSIONS.FEES_VIEW), getFeePayments);

router.route('/payments/:id')
  .get(protect, requirePermission(PERMISSIONS.FEES_VIEW), getFeePaymentById);

router.get('/payments/:id/pdf', protect, requirePermission(PERMISSIONS.FEES_VIEW), generateFeeReceiptPDF);

router.route('/schedules')
  .post(protect, requirePermission(PERMISSIONS.FEES_CREATE), createPaymentSchedule)
  .get(protect, requirePermission(PERMISSIONS.FEES_VIEW), getPaymentSchedules);

router.route('/schedules/:id')
  .put(protect, requirePermission(PERMISSIONS.FEES_UPDATE), updatePaymentSchedule);

router.post('/concession-request', protect, requirePermission(PERMISSIONS.FEES_CREATE), requestConcession);
router.put('/concession-approve', protect, requirePermission(PERMISSIONS.FEES_UPDATE), approveConcession);

module.exports = router;
