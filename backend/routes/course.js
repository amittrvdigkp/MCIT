const express = require('express');
const router = express.Router();
const {
  createCourse,
  getCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
  createBatch,
  getBatches,
  getBatchById,
  updateBatch,
  deleteBatch
} = require('../controllers/course');
const { protect, requirePermission } = require('../middleware/auth');
const { PERMISSIONS } = require('../config/permissions');

router.route('/')
  .post(protect, requirePermission(PERMISSIONS.COURSES_CREATE), createCourse)
  .get(protect, requirePermission(PERMISSIONS.COURSES_VIEW), getCourses);

router.route('/:id')
  .get(protect, requirePermission(PERMISSIONS.COURSES_VIEW), getCourseById)
  .put(protect, requirePermission(PERMISSIONS.COURSES_UPDATE), updateCourse)
  .delete(protect, requirePermission(PERMISSIONS.COURSES_DELETE), deleteCourse);

router.post('/:id/batches', protect, requirePermission(PERMISSIONS.BATCHES_CREATE), createBatch);
router.get('/:id/batches', protect, requirePermission(PERMISSIONS.BATCHES_VIEW), getBatches);

router.route('/batches/:batchId')
  .get(protect, requirePermission(PERMISSIONS.BATCHES_VIEW), getBatchById)
  .put(protect, requirePermission(PERMISSIONS.BATCHES_UPDATE), updateBatch)
  .delete(protect, requirePermission(PERMISSIONS.BATCHES_DELETE), deleteBatch);

module.exports = router;
