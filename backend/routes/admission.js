const express = require('express');
const router = express.Router();
const {
  createAdmission,
  getAdmissions,
  getAdmissionById,
  updateAdmission,
  deleteAdmission,
  generateReceipt,
  requestDiscount,
  approveDiscount
} = require('../controllers/admission');
const { protect, requirePermission } = require('../middleware/auth');
const { PERMISSIONS } = require('../config/permissions');
const upload = require('../middleware/upload');

router.route('/')
  .post(protect, requirePermission(PERMISSIONS.ADMISSIONS_CREATE), upload.single('photo'), createAdmission)
  .get(protect, requirePermission(PERMISSIONS.ADMISSIONS_VIEW), getAdmissions);

router.route('/:id')
  .get(protect, requirePermission(PERMISSIONS.ADMISSIONS_VIEW), getAdmissionById)
  .put(protect, requirePermission(PERMISSIONS.ADMISSIONS_UPDATE), updateAdmission)
  .delete(protect, requirePermission(PERMISSIONS.ADMISSIONS_DELETE), deleteAdmission);

router.post('/:id/receipt', protect, requirePermission(PERMISSIONS.ADMISSIONS_UPDATE), generateReceipt);
router.post('/:id/discount-request', protect, requirePermission(PERMISSIONS.ADMISSIONS_UPDATE), requestDiscount);
router.put('/:id/discount-approve', protect, requirePermission(PERMISSIONS.ADMISSIONS_UPDATE), approveDiscount);

module.exports = router;
