const express = require('express');
const router = express.Router();
const {
  createEnquiry,
  getEnquiries,
  getEnquiryById,
  updateEnquiry,
  deleteEnquiry,
  updateEnquiryStatus,
  assignCounselor,
  scheduleFollowUp
} = require('../controllers/enquiry');
const { protect, authorize } = require('../middleware/auth');

router.route('/')
  .post(protect, authorize('receptionist', 'branch_admin', 'super_admin'), createEnquiry)
  .get(protect, getEnquiries);

router.route('/:id')
  .get(protect, getEnquiryById)
  .put(protect, authorize('receptionist', 'branch_admin', 'super_admin'), updateEnquiry)
  .delete(protect, authorize('branch_admin', 'super_admin'), deleteEnquiry);

router.put('/:id/status', protect, authorize('receptionist', 'branch_admin', 'super_admin'), updateEnquiryStatus);
router.put('/:id/assign', protect, authorize('branch_admin', 'super_admin'), assignCounselor);
router.put('/:id/followup', protect, authorize('receptionist', 'branch_admin', 'super_admin'), scheduleFollowUp);

module.exports = router;
