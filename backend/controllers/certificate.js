const { Certificate, Marksheet } = require('../models/Certificate');
const Admission = require('../models/Admission');
const AuditLog = require('../models/AuditLog');
const QRCode = require('qrcode');
const path = require('path');
const fs = require('fs');

// @desc    Create certificate
// @route   POST /api/certificates/certificates
// @access  Private
const createCertificate = async (req, res) => {
  try {
    const { student, admission, course, batch, completionDate, grade, percentage, template, photo } = req.body;

    const certificateNumber = `CERT${Date.now().toString().slice(-8)}`;
    const verificationUrl = `${process.env.FRONTEND_URL}/verify-certificate/${certificateNumber}`;

    // Generate QR code
    const uploadsDir = path.join(__dirname, '../uploads/certificates');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const qrCodePath = path.join(uploadsDir, `qr-${certificateNumber}.png`);
    await QRCode.toFile(qrCodePath, verificationUrl);

    const certificate = await Certificate.create({
      certificateNumber,
      student,
      admission,
      course,
      batch,
      completionDate,
      grade,
      percentage,
      template,
      photo,
      qrCode: verificationUrl,
      verificationUrl,
      branch: req.user.branch,
      issuedBy: req.user.id
    });

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'create_certificate',
      entity: 'Certificate',
      entityId: certificate._id,
      details: { certificateNumber },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.status(201).json({ success: true, data: certificate });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all certificates
// @route   GET /api/certificates/certificates
// @access  Private
const getCertificates = async (req, res) => {
  try {
    const { course, batch, status } = req.query;
    
    let query = {};
    if (req.user.role !== 'super_admin') {
      query.branch = req.user.branch;
    }
    if (course) query.course = course;
    if (batch) query.batch = batch;
    if (status) query.status = status;

    const certificates = await Certificate.find(query)
      .populate('student', 'name email')
      .populate('course', 'name')
      .populate('batch', 'batchName')
      .sort({ issueDate: -1 });

    res.json({ success: true, count: certificates.length, data: certificates });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single certificate
// @route   GET /api/certificates/certificates/:id
// @access  Private
const getCertificateById = async (req, res) => {
  try {
    const certificate = await Certificate.findById(req.params.id)
      .populate('student', 'name email phone')
      .populate('course', 'name code')
      .populate('batch', 'batchName')
      .populate('issuedBy', 'name');

    if (!certificate) {
      return res.status(404).json({ success: false, message: 'Certificate not found' });
    }

    res.json({ success: true, data: certificate });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Bulk generate certificates
// @route   POST /api/certificates/certificates/bulk
// @access  Private
const bulkGenerateCertificates = async (req, res) => {
  try {
    const { batch, completionDate, grade, percentage } = req.body;

    const admissions = await Admission.find({ batch, status: 'active' });

    const certificates = [];
    for (const admission of admissions) {
      const certificateNumber = `CERT${Date.now().toString().slice(-8)}${Math.random().toString(36).substr(2, 4).toUpperCase()}`;
      const verificationUrl = `${process.env.FRONTEND_URL}/verify-certificate/${certificateNumber}`;

      const certificate = await Certificate.create({
        certificateNumber,
        student: admission.student,
        admission: admission._id,
        course: admission.course,
        batch: admission.batch,
        completionDate,
        grade,
        percentage,
        qrCode: verificationUrl,
        verificationUrl,
        branch: req.user.branch,
        issuedBy: req.user.id
      });

      certificates.push(certificate);
    }

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'bulk_generate_certificates',
      entity: 'Certificate',
      details: { batch, count: certificates.length },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.status(201).json({ success: true, count: certificates.length, data: certificates });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Verify certificate
// @route   GET /api/certificates/certificates/verify/:certificateNumber
// @access  Public
const verifyCertificate = async (req, res) => {
  try {
    const certificate = await Certificate.findOne({ certificateNumber: req.params.certificateNumber })
      .populate('student', 'name')
      .populate('course', 'name')
      .populate('batch', 'batchName');

    if (!certificate) {
      return res.status(404).json({ success: false, message: 'Certificate not found or invalid' });
    }

    certificate.isVerified = true;
    await certificate.save();

    res.json({ success: true, data: certificate });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Reprint certificate
// @route   POST /api/certificates/certificates/:id/reprint
// @access  Private
const reprintCertificate = async (req, res) => {
  try {
    const { reason } = req.body;

    const certificate = await Certificate.findById(req.params.id);

    if (!certificate) {
      return res.status(404).json({ success: false, message: 'Certificate not found' });
    }

    certificate.status = 'reprinted';
    certificate.reprintRequested = true;
    certificate.reprintReason = reason;

    await certificate.save();

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'reprint_certificate',
      entity: 'Certificate',
      entityId: certificate._id,
      details: { reason },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.json({ success: true, data: certificate });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create marksheet
// @route   POST /api/certificates/marksheets
// @access  Private
const createMarksheet = async (req, res) => {
  try {
    const { student, admission, course, subjects, template } = req.body;

    const marksheetNumber = `MS${Date.now().toString().slice(-8)}`;

    // Calculate totals
    const totalMarks = subjects.reduce((sum, subj) => sum + subj.maxMarks, 0);
    const obtainedMarks = subjects.reduce((sum, subj) => sum + subj.marksObtained, 0);
    const percentage = (obtainedMarks / totalMarks) * 100;

    let overallGrade = 'F';
    if (percentage >= 90) overallGrade = 'A+';
    else if (percentage >= 80) overallGrade = 'A';
    else if (percentage >= 70) overallGrade = 'B+';
    else if (percentage >= 60) overallGrade = 'B';
    else if (percentage >= 50) overallGrade = 'C';
    else if (percentage >= 40) overallGrade = 'D';

    const marksheet = await Marksheet.create({
      marksheetNumber,
      student,
      admission,
      course,
      subjects,
      totalMarks,
      obtainedMarks,
      percentage: percentage.toFixed(2),
      overallGrade,
      template,
      branch: req.user.branch,
      issuedBy: req.user.id
    });

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'create_marksheet',
      entity: 'Marksheet',
      entityId: marksheet._id,
      details: { marksheetNumber },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.status(201).json({ success: true, data: marksheet });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all marksheets
// @route   GET /api/certificates/marksheets
// @access  Private
const getMarksheets = async (req, res) => {
  try {
    const { course } = req.query;
    
    let query = {};
    if (req.user.role !== 'super_admin') {
      query.branch = req.user.branch;
    }
    if (course) query.course = course;

    const marksheets = await Marksheet.find(query)
      .populate('student', 'name email')
      .populate('course', 'name')
      .sort({ issueDate: -1 });

    res.json({ success: true, count: marksheets.length, data: marksheets });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single marksheet
// @route   GET /api/certificates/marksheets/:id
// @access  Private
const getMarksheetById = async (req, res) => {
  try {
    const marksheet = await Marksheet.findById(req.params.id)
      .populate('student', 'name email phone')
      .populate('course', 'name code')
      .populate('issuedBy', 'name');

    if (!marksheet) {
      return res.status(404).json({ success: false, message: 'Marksheet not found' });
    }

    res.json({ success: true, data: marksheet });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createCertificate,
  getCertificates,
  getCertificateById,
  createMarksheet,
  getMarksheets,
  getMarksheetById,
  bulkGenerateCertificates,
  verifyCertificate,
  reprintCertificate
};
