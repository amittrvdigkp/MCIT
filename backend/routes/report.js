const express = require('express');
const router = express.Router();
const {
  getEnquiryFunnel,
  getAdmissionRegister,
  getFeeCollectionSummary,
  getAttendanceReport,
  getExamResults,
  getCertificateLog,
  getStockMovement,
  getCustomReport
} = require('../controllers/report');
const { protect, authorize } = require('../middleware/auth');

router.get('/enquiry-funnel', protect, getEnquiryFunnel);
router.get('/admission-register', protect, getAdmissionRegister);
router.get('/fee-collection', protect, getFeeCollectionSummary);
router.get('/attendance', protect, getAttendanceReport);
router.get('/exam-results', protect, getExamResults);
router.get('/certificate-log', protect, getCertificateLog);
router.get('/stock-movement', protect, getStockMovement);
router.post('/custom', protect, authorize('branch_admin', 'super_admin'), getCustomReport);

module.exports = router;
