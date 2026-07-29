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
const { protect, authorize } = require('../middleware/auth');

router.route('/payments')
  .post(protect, authorize('accountant', 'receptionist', 'branch_admin', 'super_admin'), createFeePayment)
  .get(protect, getFeePayments);

router.route('/payments/:id')
  .get(protect, getFeePaymentById);

router.get('/payments/:id/pdf', protect, generateFeeReceiptPDF);

router.route('/schedules')
  .post(protect, authorize('accountant', 'branch_admin', 'super_admin'), createPaymentSchedule)
  .get(protect, getPaymentSchedules);

router.route('/schedules/:id')
  .put(protect, authorize('accountant', 'branch_admin', 'super_admin'), updatePaymentSchedule);

router.post('/concession-request', protect, authorize('accountant', 'receptionist'), requestConcession);
router.put('/concession-approve', protect, authorize('branch_admin', 'super_admin'), approveConcession);

module.exports = router;
