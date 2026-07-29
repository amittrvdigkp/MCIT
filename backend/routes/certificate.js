const express = require('express');
const router = express.Router();
const {
  createCertificate,
  getCertificates,
  getCertificateById,
  createMarksheet,
  getMarksheets,
  getMarksheetById,
  issueMarksheet,
  bulkGenerateCertificates,
  verifyCertificate,
  reprintCertificate,
  generateCertificatePDF,
  generateMarksheetPDF
} = require('../controllers/certificate');
const { protect, authorize } = require('../middleware/auth');

router.route('/certificates')
  .post(protect, authorize('branch_admin', 'super_admin'), createCertificate)
  .get(protect, getCertificates);

router.route('/certificates/:id')
  .get(protect, getCertificateById);

router.post('/certificates/bulk', protect, authorize('branch_admin', 'super_admin'), bulkGenerateCertificates);
router.post('/certificates/:id/reprint', protect, authorize('branch_admin', 'super_admin'), reprintCertificate);
router.get('/certificates/verify/:certificateNumber', protect, verifyCertificate);
router.get('/certificates/:id/pdf', protect, generateCertificatePDF);

router.route('/marksheets')
  .post(protect, authorize('branch_admin', 'super_admin'), createMarksheet)
  .get(protect, getMarksheets);

router.route('/marksheets/:id')
  .get(protect, getMarksheetById);

router.put('/marksheets/:id/issue', protect, authorize('branch_admin', 'super_admin'), issueMarksheet);
router.get('/marksheets/:id/pdf', protect, generateMarksheetPDF);

module.exports = router;
