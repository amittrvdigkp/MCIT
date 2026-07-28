const express = require('express');
const router = express.Router();
const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  submitTask,
  provideFeedback,
  getMyTasks,
  getTasksByBatch
} = require('../controllers/task');
const { protect, authorize } = require('../middleware/auth');

router.route('/')
  .post(protect, authorize('faculty', 'branch_admin', 'super_admin'), createTask)
  .get(protect, getTasks);

router.route('/my-tasks')
  .get(protect, getMyTasks);

router.route('/batch/:batchId')
  .get(protect, getTasksByBatch);

router.route('/:id')
  .get(protect, getTaskById)
  .put(protect, authorize('faculty', 'branch_admin', 'super_admin'), updateTask)
  .delete(protect, authorize('faculty', 'branch_admin', 'super_admin'), deleteTask);

router.post('/:id/submit', protect, submitTask);
router.post('/:id/feedback', protect, authorize('faculty'), provideFeedback);

module.exports = router;
