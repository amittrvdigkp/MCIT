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
const { protect, requirePermission } = require('../middleware/auth');
const { PERMISSIONS } = require('../config/permissions');

router.get('/enquiry-funnel', protect, requirePermission(PERMISSIONS.REPORTS_VIEW), getEnquiryFunnel);
router.get('/admission-register', protect, requirePermission(PERMISSIONS.REPORTS_VIEW), getAdmissionRegister);
router.get('/fee-collection', protect, requirePermission(PERMISSIONS.REPORTS_VIEW), getFeeCollectionSummary);
router.get('/attendance', protect, requirePermission(PERMISSIONS.REPORTS_VIEW), getAttendanceReport);
router.get('/exam-results', protect, requirePermission(PERMISSIONS.REPORTS_VIEW), getExamResults);
router.get('/certificate-log', protect, requirePermission(PERMISSIONS.REPORTS_VIEW), getCertificateLog);
router.get('/stock-movement', protect, requirePermission(PERMISSIONS.REPORTS_VIEW), getStockMovement);
router.post('/custom', protect, requirePermission(PERMISSIONS.REPORTS_GENERATE), getCustomReport);

module.exports = router;
