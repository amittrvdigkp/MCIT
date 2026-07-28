const Course = require('../models/Course');
const Batch = require('../models/Batch');
const AuditLog = require('../models/AuditLog');

// @desc    Create new course
// @route   POST /api/courses
// @access  Private
const createCourse = async (req, res) => {
  try {
    const { name, code, description, duration, fees, syllabus, eligibility, certificationType, category, prerequisites, careerOpportunities } = req.body;

    const course = await Course.create({
      name,
      code,
      description,
      duration,
      fees,
      syllabus,
      eligibility,
      certificationType,
      category,
      prerequisites,
      careerOpportunities,
      branch: req.user.branch
    });

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'create_course',
      entity: 'Course',
      entityId: course._id,
      details: { name, code },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.status(201).json({ success: true, data: course });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all courses
// @route   GET /api/courses
// @access  Private
const getCourses = async (req, res) => {
  try {
    const { category, isActive } = req.query;
    
    let query = {};
    if (req.user.role !== 'super_admin') {
      query.branch = req.user.branch;
    }
    if (category) query.category = category;
    if (isActive !== undefined) query.isActive = isActive === 'true';

    const courses = await Course.find(query).sort({ name: 1 });

    res.json({ success: true, count: courses.length, data: courses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single course
// @route   GET /api/courses/:id
// @access  Private
const getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id).populate('branch', 'name');

    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    res.json({ success: true, data: course });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update course
// @route   PUT /api/courses/:id
// @access  Private
const updateCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    Object.assign(course, req.body);
    await course.save();

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'update_course',
      entity: 'Course',
      entityId: course._id,
      details: req.body,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.json({ success: true, data: course });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete course
// @route   DELETE /api/courses/:id
// @access  Private
const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    await course.deleteOne();

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'delete_course',
      entity: 'Course',
      entityId: course._id,
      details: { name: course.name },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.json({ success: true, message: 'Course deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create batch for course
// @route   POST /api/courses/:id/batches
// @access  Private
const createBatch = async (req, res) => {
  try {
    const { batchName, faculty, schedule, room, lab, startDate, endDate, capacity } = req.body;

    const batch = await Batch.create({
      batchName,
      course: req.params.id,
      faculty,
      schedule,
      room,
      lab,
      startDate,
      endDate,
      capacity,
      branch: req.user.branch
    });

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'create_batch',
      entity: 'Batch',
      entityId: batch._id,
      details: { batchName },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.status(201).json({ success: true, data: batch });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get batches for course
// @route   GET /api/courses/:id/batches
// @access  Private
const getBatches = async (req, res) => {
  try {
    const { status } = req.query;
    
    let query = { course: req.params.id };
    if (status) query.status = status;

    const batches = await Batch.find(query)
      .populate('faculty', 'name email')
      .populate('course', 'name code')
      .sort({ startDate: -1 });

    res.json({ success: true, count: batches.length, data: batches });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single batch
// @route   GET /api/courses/batches/:batchId
// @access  Private
const getBatchById = async (req, res) => {
  try {
    const batch = await Batch.findById(req.params.batchId)
      .populate('faculty', 'name email phone')
      .populate('course', 'name code duration')
      .populate('branch', 'name');

    if (!batch) {
      return res.status(404).json({ success: false, message: 'Batch not found' });
    }

    res.json({ success: true, data: batch });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update batch
// @route   PUT /api/courses/batches/:batchId
// @access  Private
const updateBatch = async (req, res) => {
  try {
    const batch = await Batch.findById(req.params.batchId);

    if (!batch) {
      return res.status(404).json({ success: false, message: 'Batch not found' });
    }

    Object.assign(batch, req.body);
    await batch.save();

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'update_batch',
      entity: 'Batch',
      entityId: batch._id,
      details: req.body,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.json({ success: true, data: batch });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete batch
// @route   DELETE /api/courses/batches/:batchId
// @access  Private
const deleteBatch = async (req, res) => {
  try {
    const batch = await Batch.findById(req.params.batchId);

    if (!batch) {
      return res.status(404).json({ success: false, message: 'Batch not found' });
    }

    await batch.deleteOne();

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'delete_batch',
      entity: 'Batch',
      entityId: batch._id,
      details: { batchName: batch.batchName },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.json({ success: true, message: 'Batch deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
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
};
