const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getAuditLogs,
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  getSystemSettings,
  updateSystemSettings,
  createAnnouncement,
  getAnnouncements,
  createBranch,
  getBranches
} = require('../controllers/admin');
const { protect, authorize } = require('../middleware/auth');

router.get('/dashboard', protect, getDashboardStats);
router.get('/audit-logs', protect, authorize('super_admin', 'branch_admin'), getAuditLogs);

router.route('/users')
  .get(protect, authorize('super_admin', 'branch_admin'), getUsers)
  .post(protect, authorize('super_admin', 'branch_admin'), createUser);

router.route('/users/:id')
  .put(protect, authorize('super_admin', 'branch_admin'), updateUser)
  .delete(protect, authorize('super_admin'), deleteUser);

router.route('/settings')
  .get(protect, authorize('super_admin', 'branch_admin'), getSystemSettings)
  .put(protect, authorize('super_admin', 'branch_admin'), updateSystemSettings);

router.route('/announcements')
  .post(protect, authorize('super_admin', 'branch_admin'), createAnnouncement)
  .get(protect, getAnnouncements);

router.route('/branches')
  .post(protect, authorize('super_admin'), createBranch)
  .get(protect, authorize('super_admin'), getBranches);

module.exports = router;
