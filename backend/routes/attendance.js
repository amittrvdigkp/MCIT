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
const { protect, requirePermission } = require('../middleware/auth');
const { PERMISSIONS } = require('../config/permissions');

router.route('/')
  .post(protect, requirePermission(PERMISSIONS.ATTENDANCE_CREATE), createAttendance)
  .get(protect, requirePermission(PERMISSIONS.ATTENDANCE_VIEW), getAttendance);

router.route('/bulk')
  .post(protect, requirePermission(PERMISSIONS.ATTENDANCE_CREATE), bulkMarkAttendance);

router.route('/student/:studentId/report')
  .get(protect, requirePermission(PERMISSIONS.ATTENDANCE_VIEW), getStudentAttendanceReport);

router.route('/batch/:batchId/report')
  .get(protect, requirePermission(PERMISSIONS.ATTENDANCE_VIEW), getBatchAttendanceReport);

router.route('/:id')
  .get(protect, requirePermission(PERMISSIONS.ATTENDANCE_VIEW), getAttendanceById)
  .put(protect, requirePermission(PERMISSIONS.ATTENDANCE_UPDATE), updateAttendance)
  .delete(protect, requirePermission(PERMISSIONS.ATTENDANCE_DELETE), deleteAttendance);

module.exports = router;
