const Attendance = require('../models/Attendance');
const User = require('../models/User');
const Batch = require('../models/Batch');
const AuditLog = require('../models/AuditLog');

// @desc    Create attendance record
// @route   POST /api/attendance
// @access  Private
const createAttendance = async (req, res) => {
  try {
    const { student, batch, date, status, checkInTime, checkOutTime, notes } = req.body;

    // Check if attendance already exists for this student on this date
    const existingAttendance = await Attendance.findOne({ student, date });
    if (existingAttendance) {
      return res.status(400).json({ success: false, message: 'Attendance already marked for this student on this date' });
    }

    const attendance = await Attendance.create({
      student,
      batch,
      date,
      status,
      checkInTime,
      checkOutTime,
      notes,
      markedBy: req.user.id,
      branch: req.user.branch
    });

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'create_attendance',
      entity: 'Attendance',
      entityId: attendance._id,
      details: { student, date, status },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.status(201).json({ success: true, data: attendance });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all attendance records
// @route   GET /api/attendance
// @access  Private
const getAttendance = async (req, res) => {
  try {
    const { date, batch, student, status, page = 1, limit = 50 } = req.query;

    const query = { branch: req.user.branch };
    
    if (date) query.date = new Date(date);
    if (batch) query.batch = batch;
    if (student) query.student = student;
    if (status) query.status = status;

    const attendance = await Attendance.find(query)
      .populate('student', 'name email phone')
      .populate('batch', 'batchName')
      .populate('markedBy', 'name')
      .sort({ date: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Attendance.countDocuments(query);

    res.json({
      success: true,
      data: attendance,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get attendance by ID
// @route   GET /api/attendance/:id
// @access  Private
const getAttendanceById = async (req, res) => {
  try {
    const attendance = await Attendance.findById(req.params.id)
      .populate('student', 'name email phone')
      .populate('batch', 'batchName')
      .populate('markedBy', 'name');

    if (!attendance) {
      return res.status(404).json({ success: false, message: 'Attendance not found' });
    }

    res.json({ success: true, data: attendance });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update attendance
// @route   PUT /api/attendance/:id
// @access  Private
const updateAttendance = async (req, res) => {
  try {
    let attendance = await Attendance.findById(req.params.id);

    if (!attendance) {
      return res.status(404).json({ success: false, message: 'Attendance not found' });
    }

    Object.assign(attendance, req.body);
    await attendance.save();

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'update_attendance',
      entity: 'Attendance',
      entityId: attendance._id,
      details: req.body,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.json({ success: true, data: attendance });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete attendance
// @route   DELETE /api/attendance/:id
// @access  Private
const deleteAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.findById(req.params.id);

    if (!attendance) {
      return res.status(404).json({ success: false, message: 'Attendance not found' });
    }

    await attendance.deleteOne();

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'delete_attendance',
      entity: 'Attendance',
      entityId: attendance._id,
      details: { date: attendance.date, student: attendance.student },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.json({ success: true, message: 'Attendance deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Bulk mark attendance for a batch
// @route   POST /api/attendance/bulk
// @access  Private
const bulkMarkAttendance = async (req, res) => {
  try {
    const { batch, date, attendanceData } = req.body; // attendanceData: [{ student, status, checkInTime, checkOutTime, notes }]

    const attendanceRecords = [];
    
    for (const record of attendanceData) {
      // Check if attendance already exists
      const existing = await Attendance.findOne({ 
        student: record.student, 
        date: new Date(date) 
      });

      if (existing) {
        // Update existing
        Object.assign(existing, record);
        await existing.save();
        attendanceRecords.push(existing);
      } else {
        // Create new
        const attendance = await Attendance.create({
          ...record,
          batch,
          date: new Date(date),
          markedBy: req.user.id,
          branch: req.user.branch
        });
        attendanceRecords.push(attendance);
      }
    }

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'bulk_mark_attendance',
      entity: 'Attendance',
      details: { batch, date, count: attendanceRecords.length },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.json({ 
      success: true, 
      message: `Attendance marked for ${attendanceRecords.length} students`,
      data: attendanceRecords 
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get attendance report for a student
// @route   GET /api/attendance/student/:studentId/report
// @access  Private
const getStudentAttendanceReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const query = { 
      student: req.params.studentId,
      branch: req.user.branch
    };

    if (startDate && endDate) {
      query.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const attendance = await Attendance.find(query)
      .populate('batch', 'batchName')
      .sort({ date: -1 });

    const stats = {
      total: attendance.length,
      present: attendance.filter(a => a.status === 'present').length,
      absent: attendance.filter(a => a.status === 'absent').length,
      late: attendance.filter(a => a.status === 'late').length,
      halfDay: attendance.filter(a => a.status === 'half_day').length,
      percentage: attendance.length > 0 
        ? Math.round((attendance.filter(a => a.status === 'present').length / attendance.length) * 100)
        : 0
    };

    res.json({ success: true, data: attendance, stats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get attendance report for a batch
// @route   GET /api/attendance/batch/:batchId/report
// @access  Private
const getBatchAttendanceReport = async (req, res) => {
  try {
    const { date } = req.query;
    const query = { 
      batch: req.params.batchId,
      branch: req.user.branch
    };

    if (date) {
      query.date = new Date(date);
    }

    const attendance = await Attendance.find(query)
      .populate('student', 'name email phone')
      .sort({ date: -1 });

    const stats = {
      total: attendance.length,
      present: attendance.filter(a => a.status === 'present').length,
      absent: attendance.filter(a => a.status === 'absent').length,
      late: attendance.filter(a => a.status === 'late').length,
      halfDay: attendance.filter(a => a.status === 'half_day').length
    };

    res.json({ success: true, data: attendance, stats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createAttendance,
  getAttendance,
  getAttendanceById,
  updateAttendance,
  deleteAttendance,
  bulkMarkAttendance,
  getStudentAttendanceReport,
  getBatchAttendanceReport
};
