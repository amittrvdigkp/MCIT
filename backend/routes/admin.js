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
const { protect, requirePermission } = require('../middleware/auth');
const { PERMISSIONS } = require('../config/permissions');

router.get('/dashboard', protect, requirePermission(PERMISSIONS.DASHBOARD_VIEW), getDashboardStats);
router.get('/audit-logs', protect, requirePermission(PERMISSIONS.ADMIN_AUDIT_VIEW), getAuditLogs);

router.route('/users')
  .get(protect, requirePermission(PERMISSIONS.ADMIN_USERS_VIEW), getUsers)
  .post(protect, requirePermission(PERMISSIONS.ADMIN_USERS_CREATE), createUser);

router.route('/users/:id')
  .put(protect, requirePermission(PERMISSIONS.ADMIN_USERS_UPDATE), updateUser)
  .delete(protect, requirePermission(PERMISSIONS.ADMIN_USERS_DELETE), deleteUser);

router.route('/settings')
  .get(protect, requirePermission(PERMISSIONS.ADMIN_SETTINGS_VIEW), getSystemSettings)
  .put(protect, requirePermission(PERMISSIONS.ADMIN_SETTINGS_UPDATE), updateSystemSettings);

router.route('/announcements')
  .post(protect, requirePermission(PERMISSIONS.ADMIN_ANNOUNCEMENTS_CREATE), createAnnouncement)
  .get(protect, requirePermission(PERMISSIONS.ADMIN_VIEW), getAnnouncements);

router.route('/branches')
  .post(protect, requirePermission(PERMISSIONS.ADMIN_BRANCHES_CREATE), createBranch)
  .get(protect, requirePermission(PERMISSIONS.ADMIN_BRANCHES_CREATE), getBranches);

module.exports = router;
