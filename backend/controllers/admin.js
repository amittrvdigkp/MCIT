const User = require('../models/User');
const Branch = require('../models/Branch');
const AuditLog = require('../models/AuditLog');
const SystemSettings = require('../models/SystemSettings');
const Enquiry = require('../models/Enquiry');
const Admission = require('../models/Admission');
const { Fee } = require('../models/Fee');
const Task = require('../models/Task');

// @desc    Get dashboard statistics
// @route   GET /api/admin/dashboard
// @access  Private
const getDashboardStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const branchFilter = req.user.role !== 'super_admin' ? { branch: req.user.branch } : {};

    // Today's admissions
    const todayAdmissions = await Admission.countDocuments({
      ...branchFilter,
      admissionDate: { $gte: today }
    });

    // Pending fees
    const pendingFees = await Fee.countDocuments({
      ...branchFilter,
      status: 'pending'
    });

    // New enquiries
    const newEnquiries = await Enquiry.countDocuments({
      ...branchFilter,
      status: 'new'
    });

    // Active students
    const activeStudents = await Admission.countDocuments({
      ...branchFilter,
      status: 'active'
    });

    // Total fee collection this month
    const thisMonth = new Date();
    thisMonth.setDate(1);
    const feeCollection = await Fee.aggregate([
      { $match: { ...branchFilter, paymentDate: { $gte: thisMonth } } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    // Enquiry conversion rate
    const totalEnquiries = await Enquiry.countDocuments(branchFilter);
    const convertedEnquiries = await Enquiry.countDocuments({
      ...branchFilter,
      status: 'converted'
    });
    const conversionRate = totalEnquiries > 0 ? (convertedEnquiries / totalEnquiries) * 100 : 0;

    // Pending tasks
    const pendingTasks = await Task.countDocuments({
      ...branchFilter,
      status: 'pending'
    });

    res.json({
      success: true,
      data: {
        todayAdmissions,
        pendingFees,
        newEnquiries,
        activeStudents,
        monthlyFeeCollection: feeCollection[0]?.total || 0,
        conversionRate: conversionRate.toFixed(2),
        pendingTasks
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get audit logs
// @route   GET /api/admin/audit-logs
// @access  Private
const getAuditLogs = async (req, res) => {
  try {
    const { user, action, entity, startDate, endDate, page = 1, limit = 50 } = req.query;
    
    let query = {};
    if (req.user.role !== 'super_admin') {
      query.branch = req.user.branch;
    }
    if (user) query.user = user;
    if (action) query.action = action;
    if (entity) query.entity = entity;
    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) query.timestamp.$gte = new Date(startDate);
      if (endDate) query.timestamp.$lte = new Date(endDate);
    }

    const logs = await AuditLog.find(query)
      .populate('user', 'name email')
      .sort({ timestamp: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await AuditLog.countDocuments(query);

    res.json({
      success: true,
      count: logs.length,
      total,
      pages: Math.ceil(total / limit),
      data: logs
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private
const getUsers = async (req, res) => {
  try {
    const { role, branch, isActive, search, page = 1, limit = 20 } = req.query;
    
    let query = {};
    if (req.user.role !== 'super_admin') {
      query.branch = req.user.branch;
    }
    if (role) query.role = role;
    if (branch) query.branch = branch;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    
    // Search by name or email
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(query)
      .populate('branch', 'name')
      .select('-password')
      .sort({ name: 1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await User.countDocuments(query);

    res.json({ 
      success: true, 
      count: users.length,
      total,
      pages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      data: users 
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create user
// @route   POST /api/admin/users
// @access  Private
const createUser = async (req, res) => {
  try {
    const { name, email, password, phone, role, branch, permissions } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      phone,
      role,
      branch,
      permissions
    });

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'create_user',
      entity: 'User',
      entityId: user._id,
      details: { name, email, role },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.status(201).json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update user
// @route   PUT /api/admin/users/:id
// @access  Private
const updateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    Object.assign(user, req.body);
    await user.save();

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'update_user',
      entity: 'User',
      entityId: user._id,
      details: req.body,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    await user.deleteOne();

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'delete_user',
      entity: 'User',
      entityId: user._id,
      details: { name: user.name },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get system settings
// @route   GET /api/admin/settings
// @access  Private
const getSystemSettings = async (req, res) => {
  try {
    let query = {};
    if (req.user.role !== 'super_admin') {
      query.branch = req.user.branch;
    }

    const settings = await SystemSettings.findOne(query);

    if (!settings) {
      // Create default settings
      const newSettings = await SystemSettings.create({
        institute: {
          name: 'MCIT Institute',
          address: {}
        },
        branch: req.user.branch
      });
      return res.json({ success: true, data: newSettings });
    }

    res.json({ success: true, data: settings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update system settings
// @route   PUT /api/admin/settings
// @access  Private
const updateSystemSettings = async (req, res) => {
  try {
    let query = {};
    if (req.user.role !== 'super_admin') {
      query.branch = req.user.branch;
    }

    const settings = await SystemSettings.findOne(query);

    if (!settings) {
      const newSettings = await SystemSettings.create({
        ...req.body,
        branch: req.user.branch
      });
      return res.json({ success: true, data: newSettings });
    }

    Object.assign(settings, req.body);
    await settings.save();

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'update_system_settings',
      entity: 'SystemSettings',
      details: req.body,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.json({ success: true, data: settings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create announcement
// @route   POST /api/admin/announcements
// @access  Private
const createAnnouncement = async (req, res) => {
  try {
    const { title, message, targetAudience, priority } = req.body;

    const announcement = {
      title,
      message,
      targetAudience,
      priority: priority || 'normal',
      createdBy: req.user.id,
      createdAt: new Date()
    };

    // Store in system settings
    let query = {};
    if (req.user.role !== 'super_admin') {
      query.branch = req.user.branch;
    }

    const settings = await SystemSettings.findOne(query);
    if (!settings.announcements) {
      settings.announcements = [];
    }
    settings.announcements.push(announcement);
    await settings.save();

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'create_announcement',
      entity: 'Announcement',
      details: { title },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.status(201).json({ success: true, data: announcement });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get announcements
// @route   GET /api/admin/announcements
// @access  Private
const getAnnouncements = async (req, res) => {
  try {
    let query = {};
    if (req.user.role !== 'super_admin') {
      query.branch = req.user.branch;
    }

    const settings = await SystemSettings.findOne(query);
    const announcements = settings?.announcements || [];

    res.json({ success: true, count: announcements.length, data: announcements });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create branch
// @route   POST /api/admin/branches
// @access  Private
const createBranch = async (req, res) => {
  try {
    const { name, code, address, phone, email } = req.body;

    const branch = await Branch.create({
      name,
      code,
      address,
      phone,
      email
    });

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'create_branch',
      entity: 'Branch',
      entityId: branch._id,
      details: { name, code },
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });

    res.status(201).json({ success: true, data: branch });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get branches
// @route   GET /api/admin/branches
// @access  Private
const getBranches = async (req, res) => {
  try {
    const branches = await Branch.find({ isActive: true }).sort({ name: 1 });

    res.json({ success: true, count: branches.length, data: branches });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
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
};
