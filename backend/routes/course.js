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
const { protect, authorize } = require('../middleware/auth');

router.route('/')
  .post(protect, authorize('branch_admin', 'super_admin'), createCourse)
  .get(protect, getCourses);

router.route('/:id')
  .get(protect, getCourseById)
  .put(protect, authorize('branch_admin', 'super_admin'), updateCourse)
  .delete(protect, authorize('super_admin'), deleteCourse);

router.post('/:id/batches', protect, authorize('branch_admin', 'super_admin'), createBatch);
router.get('/:id/batches', protect, getBatches);

router.route('/batches/:batchId')
  .get(protect, getBatchById)
  .put(protect, authorize('branch_admin', 'super_admin'), updateBatch)
  .delete(protect, authorize('branch_admin', 'super_admin'), deleteBatch);

module.exports = router;
