const Enquiry = require('../models/Enquiry');
const Admission = require('../models/Admission');
const { Fee } = require('../models/Fee');
const { Certificate } = require('../models/Certificate');
const { StockTransaction } = require('../models/Stock');
const Course = require('../models/Course');
const Batch = require('../models/Batch');
const Attendance = require('../models/Attendance');

// @desc    Get enquiry conversion funnel
// @route   GET /api/reports/enquiry-funnel
// @access  Private
const getEnquiryFunnel = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    let dateFilter = {};
    if (startDate || endDate) {
      dateFilter.createdAt = {};
      if (startDate) dateFilter.createdAt.$gte = new Date(startDate);
      if (endDate) dateFilter.createdAt.$lte = new Date(endDate);
    }

    const branchFilter = req.user.role !== 'super_admin' ? { branch: req.user.branch } : {};

    const funnel = {
      new: await Enquiry.countDocuments({ ...branchFilter, ...dateFilter, status: 'new' }),
      contacted: await Enquiry.countDocuments({ ...branchFilter, ...dateFilter, status: 'contacted' }),
      demoScheduled: await Enquiry.countDocuments({ ...branchFilter, ...dateFilter, status: 'demo_scheduled' }),
      converted: await Enquiry.countDocuments({ ...branchFilter, ...dateFilter, status: 'converted' }),
      lost: await Enquiry.countDocuments({ ...branchFilter, ...dateFilter, status: 'lost' })
    };

    const total = Object.values(funnel).reduce((sum, val) => sum + val, 0);

    res.json({
      success: true,
      data: {
        funnel,
        total,
        conversionRate: total > 0 ? ((funnel.converted / total) * 100).toFixed(2) : 0
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get admission register
// @route   GET /api/reports/admission-register
// @access  Private
const getAdmissionRegister = async (req, res) => {
  try {
    const { startDate, endDate, course, batch } = req.query;
    
    let query = {};
    if (req.user.role !== 'super_admin') {
      query.branch = req.user.branch;
    }
    if (course) query.course = course;
    if (batch) query.batch = batch;
    if (startDate || endDate) {
      query.admissionDate = {};
      if (startDate) query.admissionDate.$gte = new Date(startDate);
      if (endDate) query.admissionDate.$lte = new Date(endDate);
    }

    const admissions = await Admission.find(query)
      .populate('student', 'name email phone')
      .populate('course', 'name code')
      .populate('batch', 'batchName')
      .sort({ admissionDate: -1 });

    // Group by date
    const byDate = {};
    admissions.forEach(adm => {
      const date = adm.admissionDate.toISOString().split('T')[0];
      if (!byDate[date]) byDate[date] = [];
      byDate[date].push(adm);
    });

    // Group by course
    const byCourse = {};
    admissions.forEach(adm => {
      const courseName = adm.course?.name || 'Unknown';
      if (!byCourse[courseName]) byCourse[courseName] = [];
      byCourse[courseName].push(adm);
    });

    res.json({
      success: true,
      data: {
        total: admissions.length,
        byDate,
        byCourse,
        admissions
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get fee collection summary
// @route   GET /api/reports/fee-collection
// @access  Private
const getFeeCollectionSummary = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    let dateFilter = {};
    if (startDate || endDate) {
      dateFilter.paymentDate = {};
      if (startDate) dateFilter.paymentDate.$gte = new Date(startDate);
      if (endDate) dateFilter.paymentDate.$lte = new Date(endDate);
    }

    const branchFilter = req.user.role !== 'super_admin' ? { branch: req.user.branch } : {};

    const collected = await Fee.aggregate([
      { $match: { ...branchFilter, ...dateFilter, status: 'paid' } },
      { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }
    ]);

    const pending = await Fee.aggregate([
      { $match: { ...branchFilter, status: 'pending' } },
      { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }
    ]);

    const overdue = await Fee.aggregate([
      { $match: { ...branchFilter, status: 'overdue' } },
      { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }
    ]);

    // By payment method
    const byMethod = await Fee.aggregate([
      { $match: { ...branchFilter, ...dateFilter, status: 'paid' } },
      { $group: { _id: '$paymentMethod', total: { $sum: '$amount' }, count: { $sum: 1 } } }
    ]);

    res.json({
      success: true,
      data: {
        collected: collected[0] || { total: 0, count: 0 },
        pending: pending[0] || { total: 0, count: 0 },
        overdue: overdue[0] || { total: 0, count: 0 },
        byMethod
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get attendance report
// @route   GET /api/reports/attendance
// @access  Private
const getAttendanceReport = async (req, res) => {
  try {
    const { batch, startDate, endDate } = req.query;
    
    let query = {};
    if (req.user.role !== 'super_admin') {
      query.branch = req.user.branch;
    }
    if (batch) query.batch = batch;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const attendance = await Attendance.find(query)
      .populate('student', 'name email')
      .populate('batch', 'batchName')
      .sort({ date: -1 });

    // Calculate statistics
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

    // Group by date
    const byDate = {};
    attendance.forEach(att => {
      const date = att.date.toISOString().split('T')[0];
      if (!byDate[date]) byDate[date] = { present: 0, absent: 0, late: 0, halfDay: 0 };
      byDate[date][att.status]++;
    });

    // Group by student
    const byStudent = {};
    attendance.forEach(att => {
      const studentId = att.student._id.toString();
      if (!byStudent[studentId]) {
        byStudent[studentId] = {
          student: att.student,
          present: 0,
          absent: 0,
          late: 0,
          halfDay: 0,
          total: 0
        };
      }
      byStudent[studentId][att.status]++;
      byStudent[studentId].total++;
      byStudent[studentId].percentage = Math.round((byStudent[studentId].present / byStudent[studentId].total) * 100);
    });

    res.json({
      success: true,
      data: {
        attendance,
        stats,
        byDate,
        byStudent
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get exam results
// @route   GET /api/reports/exam-results
// @access  Private
const getExamResults = async (req, res) => {
  try {
    const { course, batch } = req.query;
    
    // This is a placeholder - you would need an Exam model
    // For now, return mock data structure
    res.json({
      success: true,
      data: {
        message: 'Exam module requires separate implementation',
        structure: {
          course,
          batch,
          results: [],
          passPercentage: 0
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get certificate issuance log
// @route   GET /api/reports/certificate-log
// @access  Private
const getCertificateLog = async (req, res) => {
  try {
    const { startDate, endDate, course } = req.query;
    
    let query = {};
    if (req.user.role !== 'super_admin') {
      query.branch = req.user.branch;
    }
    if (course) query.course = course;
    if (startDate || endDate) {
      query.issueDate = {};
      if (startDate) query.issueDate.$gte = new Date(startDate);
      if (endDate) query.issueDate.$lte = new Date(endDate);
    }

    const certificates = await Certificate.find(query)
      .populate('student', 'name email')
      .populate('course', 'name')
      .sort({ issueDate: -1 });

    res.json({
      success: true,
      count: certificates.length,
      data: certificates
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get stock movement report
// @route   GET /api/reports/stock-movement
// @access  Private
const getStockMovement = async (req, res) => {
  try {
    const { startDate, endDate, item, type } = req.query;
    
    let query = {};
    if (req.user.role !== 'super_admin') {
      query.branch = req.user.branch;
    }
    if (item) query.item = item;
    if (type) query.type = type;
    if (startDate || endDate) {
      query.transactionDate = {};
      if (startDate) query.transactionDate.$gte = new Date(startDate);
      if (endDate) query.transactionDate.$lte = new Date(endDate);
    }

    const transactions = await StockTransaction.find(query)
      .populate('item', 'name code category')
      .populate('performedBy', 'name')
      .sort({ transactionDate: -1 });

    // Calculate total value
    const totalIn = transactions
      .filter(t => t.type === 'in')
      .reduce((sum, t) => sum + (t.quantity * t.item?.purchasePrice || 0), 0);

    const totalOut = transactions
      .filter(t => t.type === 'out')
      .reduce((sum, t) => sum + (t.quantity * t.item?.sellingPrice || 0), 0);

    res.json({
      success: true,
      count: transactions.length,
      data: {
        transactions,
        summary: {
          totalIn,
          totalOut,
          netValue: totalOut - totalIn
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get custom report
// @route   POST /api/reports/custom
// @access  Private
const getCustomReport = async (req, res) => {
  try {
    const { reportType, filters, columns } = req.body;

    let data = [];
    let query = { ...filters };
    
    if (req.user.role !== 'super_admin') {
      query.branch = req.user.branch;
    }

    switch (reportType) {
      case 'enquiries':
        data = await Enquiry.find(query).populate('courseInterest', 'name').sort({ createdAt: -1 });
        break;
      case 'admissions':
        data = await Admission.find(query)
          .populate('student', 'name email')
          .populate('course', 'name')
          .sort({ admissionDate: -1 });
        break;
      case 'fees':
        data = await Fee.find(query).populate('admission', 'enrollmentNumber').sort({ paymentDate: -1 });
        break;
      case 'courses':
        data = await Course.find(query).sort({ name: 1 });
        break;
      case 'batches':
        data = await Batch.find(query).populate('course', 'name').sort({ startDate: -1 });
        break;
      default:
        return res.status(400).json({ success: false, message: 'Invalid report type' });
    }

    res.json({
      success: true,
      count: data.length,
      data,
      columns
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getEnquiryFunnel,
  getAdmissionRegister,
  getFeeCollectionSummary,
  getAttendanceReport,
  getExamResults,
  getCertificateLog,
  getStockMovement,
  getCustomReport
};
