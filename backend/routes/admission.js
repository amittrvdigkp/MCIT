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
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.route('/')
  .post(protect, authorize('receptionist', 'branch_admin', 'super_admin'), upload.single('photo'), createAdmission)
  .get(protect, getAdmissions);

router.route('/:id')
  .get(protect, getAdmissionById)
  .put(protect, authorize('receptionist', 'branch_admin', 'super_admin'), updateAdmission)
  .delete(protect, authorize('branch_admin', 'super_admin'), deleteAdmission);

router.post('/:id/receipt', protect, authorize('receptionist', 'accountant', 'branch_admin', 'super_admin'), generateReceipt);
router.post('/:id/discount-request', protect, authorize('receptionist', 'branch_admin'), requestDiscount);
router.put('/:id/discount-approve', protect, authorize('branch_admin', 'super_admin'), approveDiscount);

module.exports = router;
