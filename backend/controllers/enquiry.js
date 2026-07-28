const Enquiry = require('../models/Enquiry');
const AuditLog = require('../models/AuditLog');
const { v4: uuidv4 } = require('uuid');

// @desc    Create new enquiry
// @route   POST /api/enquiries
// @access  Private
const createEnquiry = async (req, res) => {
  try {
    const { name, phone, email, courseInterest, source, referralBy, notes } = req.body;

    // Check for duplicate enquiry (same phone or email in last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const duplicateEnquiry = await Enquiry.findOne({
      $or: [{ phone }, { email }],
      createdAt: { $gte: thirtyDaysAgo }
    });

    if (duplicateEnquiry) {
      return res.status(400).json({ 
        success: false, 
        message: 'Duplicate enquiry detected. An enquiry with this phone/email already exists in the last 30 days.',
        existingEnquiry: duplicateEnquiry._id
      });
    }

    // Generate enquiry number
    const enquiryNumber = `ENQ${Date.now().toString().slice(-6)}`;

    const enquiry = await Enquiry.create({
      enquiryNumber,
      name,
      phone,
      email,
      courseInterest,
      source,
      referralBy,
      notes,
      branch: req.user.branch,
      createdBy: req.user.id
    });

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'create_enquiry',
      entity: 'Enquiry',
      entityId: enquiry._id,
      details: { enquiryNumber, name, phone },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.status(201).json({ success: true, data: enquiry });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all enquiries
// @route   GET /api/enquiries
// @access  Private
const getEnquiries = async (req, res) => {
  try {
    const { status, source, assignedTo, startDate, endDate } = req.query;
    
    let query = {};
    
    if (req.user.role !== 'super_admin') {
      query.branch = req.user.branch;
    }
    
    if (status) query.status = status;
    if (source) query.source = source;
    if (assignedTo) query.assignedTo = assignedTo;
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const enquiries = await Enquiry.find(query)
      .populate('courseInterest', 'name code')
      .populate('assignedTo', 'name email')
      .populate('referralBy', 'name email')
      .populate('branch', 'name')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: enquiries.length, data: enquiries });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single enquiry
// @route   GET /api/enquiries/:id
// @access  Private
const getEnquiryById = async (req, res) => {
  try {
    const enquiry = await Enquiry.findById(req.params.id)
      .populate('courseInterest', 'name code duration fees')
      .populate('assignedTo', 'name email phone')
      .populate('referralBy', 'name email')
      .populate('branch', 'name')
      .populate('createdBy', 'name');

    if (!enquiry) {
      return res.status(404).json({ success: false, message: 'Enquiry not found' });
    }

    res.json({ success: true, data: enquiry });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update enquiry
// @route   PUT /api/enquiries/:id
// @access  Private
const updateEnquiry = async (req, res) => {
  try {
    const enquiry = await Enquiry.findById(req.params.id);

    if (!enquiry) {
      return res.status(404).json({ success: false, message: 'Enquiry not found' });
    }

    Object.assign(enquiry, req.body);
    await enquiry.save();

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'update_enquiry',
      entity: 'Enquiry',
      entityId: enquiry._id,
      details: req.body,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.json({ success: true, data: enquiry });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete enquiry
// @route   DELETE /api/enquiries/:id
// @access  Private
const deleteEnquiry = async (req, res) => {
  try {
    const enquiry = await Enquiry.findById(req.params.id);

    if (!enquiry) {
      return res.status(404).json({ success: false, message: 'Enquiry not found' });
    }

    await enquiry.deleteOne();

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'delete_enquiry',
      entity: 'Enquiry',
      entityId: enquiry._id,
      details: { enquiryNumber: enquiry.enquiryNumber },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.json({ success: true, message: 'Enquiry deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update enquiry status
// @route   PUT /api/enquiries/:id/status
// @access  Private
const updateEnquiryStatus = async (req, res) => {
  try {
    const { status, lostReason, convertedToAdmission } = req.body;

    const enquiry = await Enquiry.findById(req.params.id);

    if (!enquiry) {
      return res.status(404).json({ success: false, message: 'Enquiry not found' });
    }

    enquiry.status = status;
    if (lostReason) enquiry.lostReason = lostReason;
    if (convertedToAdmission) enquiry.convertedToAdmission = convertedToAdmission;

    await enquiry.save();

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'update_enquiry_status',
      entity: 'Enquiry',
      entityId: enquiry._id,
      details: { status, lostReason },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.json({ success: true, data: enquiry });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Assign counselor to enquiry
// @route   PUT /api/enquiries/:id/assign
// @access  Private
const assignCounselor = async (req, res) => {
  try {
    const { assignedTo } = req.body;

    const enquiry = await Enquiry.findById(req.params.id);

    if (!enquiry) {
      return res.status(404).json({ success: false, message: 'Enquiry not found' });
    }

    enquiry.assignedTo = assignedTo;
    await enquiry.save();

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'assign_counselor',
      entity: 'Enquiry',
      entityId: enquiry._id,
      details: { assignedTo },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.json({ success: true, data: enquiry });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Schedule follow-up
// @route   PUT /api/enquiries/:id/followup
// @access  Private
const scheduleFollowUp = async (req, res) => {
  try {
    const { followUpDate, notes } = req.body;

    const enquiry = await Enquiry.findById(req.params.id);

    if (!enquiry) {
      return res.status(404).json({ success: false, message: 'Enquiry not found' });
    }

    enquiry.followUpDate = followUpDate;
    if (notes) enquiry.notes = notes;
    enquiry.status = 'contacted';

    await enquiry.save();

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'schedule_followup',
      entity: 'Enquiry',
      entityId: enquiry._id,
      details: { followUpDate },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.json({ success: true, data: enquiry });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createEnquiry,
  getEnquiries,
  getEnquiryById,
  updateEnquiry,
  deleteEnquiry,
  updateEnquiryStatus,
  assignCounselor,
  scheduleFollowUp
};
