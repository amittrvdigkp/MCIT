const express = require('express');
const router = express.Router();
const {
  createAttendance,
  getAttendance,
  getAttendanceById,
  updateAttendance,
  deleteAttendance,
  bulkMarkAttendance,
  getStudentAttendanceReport,
  getBatchAttendanceReport
} = require('../controllers/attendance');
const { protect, authorize } = require('../middleware/auth');

router.route('/')
  .post(protect, authorize('receptionist', 'faculty', 'branch_admin', 'super_admin'), createAttendance)
  .get(protect, getAttendance);

router.route('/bulk')
  .post(protect, authorize('receptionist', 'faculty', 'branch_admin', 'super_admin'), bulkMarkAttendance);

router.route('/student/:studentId/report')
  .get(protect, getStudentAttendanceReport);

router.route('/batch/:batchId/report')
  .get(protect, getBatchAttendanceReport);

router.route('/:id')
  .get(protect, getAttendanceById)
  .put(protect, authorize('receptionist', 'faculty', 'branch_admin', 'super_admin'), updateAttendance)
  .delete(protect, authorize('branch_admin', 'super_admin'), deleteAttendance);

module.exports = router;
