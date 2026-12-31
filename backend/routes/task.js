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
const { protect, requirePermission } = require('../middleware/auth');
const { PERMISSIONS } = require('../config/permissions');

router.route('/')
  .post(protect, requirePermission(PERMISSIONS.TASKS_CREATE), createTask)
  .get(protect, requirePermission(PERMISSIONS.TASKS_VIEW), getTasks);

router.route('/my-tasks')
  .get(protect, requirePermission(PERMISSIONS.TASKS_VIEW), getMyTasks);

router.route('/batch/:batchId')
  .get(protect, requirePermission(PERMISSIONS.TASKS_VIEW), getTasksByBatch);

router.route('/:id')
  .get(protect, requirePermission(PERMISSIONS.TASKS_VIEW), getTaskById)
  .put(protect, requirePermission(PERMISSIONS.TASKS_UPDATE), updateTask)
  .delete(protect, requirePermission(PERMISSIONS.TASKS_DELETE), deleteTask);

router.post('/:id/submit', protect, requirePermission(PERMISSIONS.TASKS_UPDATE), submitTask);
router.post('/:id/feedback', protect, requirePermission(PERMISSIONS.TASKS_UPDATE), provideFeedback);

module.exports = router;
