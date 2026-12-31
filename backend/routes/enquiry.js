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
const { protect, requirePermission } = require('../middleware/auth');
const { PERMISSIONS } = require('../config/permissions');

router.route('/')
  .post(protect, requirePermission(PERMISSIONS.ENQUIRIES_CREATE), createEnquiry)
  .get(protect, requirePermission(PERMISSIONS.ENQUIRIES_VIEW), getEnquiries);

router.route('/:id')
  .get(protect, requirePermission(PERMISSIONS.ENQUIRIES_VIEW), getEnquiryById)
  .put(protect, requirePermission(PERMISSIONS.ENQUIRIES_UPDATE), updateEnquiry)
  .delete(protect, requirePermission(PERMISSIONS.ENQUIRIES_DELETE), deleteEnquiry);

router.put('/:id/status', protect, requirePermission(PERMISSIONS.ENQUIRIES_UPDATE), updateEnquiryStatus);
router.put('/:id/assign', protect, requirePermission(PERMISSIONS.ENQUIRIES_UPDATE), assignCounselor);
router.put('/:id/followup', protect, requirePermission(PERMISSIONS.ENQUIRIES_UPDATE), scheduleFollowUp);

module.exports = router;
