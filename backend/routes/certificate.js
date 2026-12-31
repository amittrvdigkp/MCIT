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
const { protect, requirePermission } = require('../middleware/auth');
const { PERMISSIONS } = require('../config/permissions');

router.route('/certificates')
  .post(protect, requirePermission(PERMISSIONS.CERTIFICATES_CREATE), createCertificate)
  .get(protect, requirePermission(PERMISSIONS.CERTIFICATES_VIEW), getCertificates);

router.route('/certificates/:id')
  .get(protect, requirePermission(PERMISSIONS.CERTIFICATES_VIEW), getCertificateById);

router.post('/certificates/bulk', protect, requirePermission(PERMISSIONS.CERTIFICATES_CREATE), bulkGenerateCertificates);
router.post('/certificates/:id/reprint', protect, requirePermission(PERMISSIONS.CERTIFICATES_UPDATE), reprintCertificate);
router.get('/certificates/verify/:certificateNumber', protect, requirePermission(PERMISSIONS.CERTIFICATES_VIEW), verifyCertificate);
router.get('/certificates/:id/pdf', protect, requirePermission(PERMISSIONS.CERTIFICATES_VIEW), generateCertificatePDF);

router.route('/marksheets')
  .post(protect, requirePermission(PERMISSIONS.CERTIFICATES_CREATE), createMarksheet)
  .get(protect, requirePermission(PERMISSIONS.CERTIFICATES_VIEW), getMarksheets);

router.route('/marksheets/:id')
  .get(protect, requirePermission(PERMISSIONS.CERTIFICATES_VIEW), getMarksheetById);

router.put('/marksheets/:id/issue', protect, requirePermission(PERMISSIONS.CERTIFICATES_UPDATE), issueMarksheet);
router.get('/marksheets/:id/pdf', protect, requirePermission(PERMISSIONS.CERTIFICATES_VIEW), generateMarksheetPDF);

module.exports = router;
