const { Certificate, Marksheet } = require('../models/Certificate');
const Admission = require('../models/Admission');
const AuditLog = require('../models/AuditLog');
const QRCode = require('qrcode');
const PDFDocument = require('pdfkit');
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

// @desc    Generate certificate PDF
// @route   GET /api/certificates/certificates/:id/pdf
// @access  Private
const generateCertificatePDF = async (req, res) => {
  try {
    const certificate = await Certificate.findById(req.params.id)
      .populate('student', 'name email phone')
      .populate('course', 'name code')
      .populate('batch', 'batchName')
      .populate('branch', 'name address');

    if (!certificate) {
      return res.status(404).json({ success: false, message: 'Certificate not found' });
    }

    const uploadsDir = path.join(__dirname, '../uploads/certificates');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const pdfPath = path.join(uploadsDir, `certificate-${certificate.certificateNumber}.pdf`);

    // Create PDF
    const doc = new PDFDocument({ size: 'A4', layout: 'landscape' });
    doc.pipe(fs.createWriteStream(pdfPath));

    // Border
    doc.rect(50, 50, 742, 542).stroke();

    // Header
    doc.fontSize(36).font('Helvetica-Bold').text('CERTIFICATE OF COMPLETION', { align: 'center' });
    doc.moveDown();

    // Institute Name
    doc.fontSize(24).text(certificate.branch.name || 'MCIT Institute', { align: 'center' });
    doc.fontSize(12).text(certificate.branch.address?.city || '', { align: 'center' });
    doc.moveDown(2);

    // Certificate Number
    doc.fontSize(10).text(`Certificate No: ${certificate.certificateNumber}`, { align: 'right' });
    doc.moveDown();

    // Content
    doc.fontSize(14).text('This is to certify that', { align: 'center' });
    doc.fontSize(20).font('Helvetica-Bold').text(certificate.student.name, { align: 'center' });
    doc.fontSize(14).font('Helvetica').text('has successfully completed the course', { align: 'center' });
    doc.fontSize(18).font('Helvetica-Bold').text(certificate.course.name, { align: 'center' });
    doc.moveDown();

    // Details
    doc.fontSize(12).text(`Batch: ${certificate.batch?.batchName || 'N/A'}`, { align: 'center' });
    doc.text(`Grade: ${certificate.grade || 'N/A'}`, { align: 'center' });
    if (certificate.percentage) {
      doc.text(`Percentage: ${certificate.percentage}%`, { align: 'center' });
    }
    doc.text(`Completion Date: ${certificate.completionDate ? new Date(certificate.completionDate).toLocaleDateString() : 'N/A'}`, { align: 'center' });
    doc.moveDown(2);

    // Issue Date
    doc.fontSize(12).text(`Date of Issue: ${new Date(certificate.issueDate).toLocaleDateString()}`, { align: 'center' });
    doc.moveDown(3);

    // Signature
    doc.fontSize(12).text('_________________', { align: 'left' });
    doc.text('Principal/Director', { align: 'left' });
    doc.text('_________________', { align: 'right' });
    doc.text('Institute Seal', { align: 'right' });

    // Generate QR Code
    const qrData = `CERT:${certificate.certificateNumber}|STU:${certificate.student.name}|COURSE:${certificate.course.name}|DATE:${new Date(certificate.issueDate).toISOString()}`;
    const qrCodeDataUrl = await QRCode.toDataURL(qrData);

    // Add QR Code to bottom right
    doc.image(qrCodeDataUrl, 650, 480, { width: 100, height: 100 });
    doc.fontSize(8).text('Scan to Verify', 665, 585, { width: 70, align: 'center' });

    doc.end();

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'generate_certificate_pdf',
      entity: 'Certificate',
      entityId: certificate._id,
      details: { certificateNumber: certificate.certificateNumber },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.json({ 
      success: true, 
      message: 'Certificate PDF generated successfully',
      pdfPath: `/uploads/certificates/certificate-${certificate.certificateNumber}.pdf`
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create marksheet
// @route   POST /api/certificates/marksheets
// @access  Private
const createMarksheet = async (req, res) => {
  try {
    const { student, admission, course, percentage, overallGrade, issueDate, examDate, status, template } = req.body;

    const marksheetNumber = `MS${Date.now().toString().slice(-8)}`;

    const marksheet = await Marksheet.create({
      marksheetNumber,
      student,
      admission,
      course,
      percentage: percentage || 0,
      overallGrade: overallGrade || 'N/A',
      issueDate: issueDate || new Date(),
      examDate: examDate || null,
      status: status || 'pending',
      template: template || 'default',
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

// @desc    Issue marksheet
// @route   PUT /api/certificates/marksheets/:id/issue
// @access  Private
const issueMarksheet = async (req, res) => {
  try {
    const marksheet = await Marksheet.findById(req.params.id);

    if (!marksheet) {
      return res.status(404).json({ success: false, message: 'Marksheet not found' });
    }

    if (marksheet.status === 'issued') {
      return res.status(400).json({ success: false, message: 'Marksheet already issued' });
    }

    marksheet.status = 'issued';
    marksheet.issuedDate = new Date();
    marksheet.issuedBy = req.user.id;
    await marksheet.save();

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'issue_marksheet',
      entity: 'Marksheet',
      entityId: marksheet._id,
      details: { marksheetNumber: marksheet.marksheetNumber },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.json({ success: true, data: marksheet, message: 'Marksheet issued successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Generate marksheet PDF
// @route   GET /api/certificates/marksheets/:id/pdf
// @access  Private
const generateMarksheetPDF = async (req, res) => {
  try {
    const marksheet = await Marksheet.findById(req.params.id)
      .populate('student', 'name email phone')
      .populate('course', 'name code')
      .populate('branch', 'name address');

    if (!marksheet) {
      return res.status(404).json({ success: false, message: 'Marksheet not found' });
    }

    const uploadsDir = path.join(__dirname, '../uploads/marksheets');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const pdfPath = path.join(uploadsDir, `marksheet-${marksheet.marksheetNumber}.pdf`);

    // Create PDF
    const doc = new PDFDocument({ size: 'A4' });
    doc.pipe(fs.createWriteStream(pdfPath));

    // Header
    doc.fontSize(24).font('Helvetica-Bold').text('MARKSHEET', { align: 'center' });
    doc.moveDown();

    // Institute Name
    doc.fontSize(16).text(marksheet.branch.name || 'MCIT Institute', { align: 'center' });
    doc.fontSize(12).text(marksheet.branch.address?.city || '', { align: 'center' });
    doc.moveDown(2);

    // Student Details
    doc.fontSize(12).font('Helvetica-Bold').text('Student Details:');
    doc.fontSize(11).font('Helvetica').text(`Name: ${marksheet.student.name}`);
    doc.text(`Email: ${marksheet.student.email}`);
    doc.text(`Phone: ${marksheet.student.phone || 'N/A'}`);
    doc.moveDown();

    // Course Details
    doc.fontSize(12).font('Helvetica-Bold').text('Course Details:');
    doc.fontSize(11).font('Helvetica').text(`Course: ${marksheet.course.name}`);
    doc.text(`Course Code: ${marksheet.course.code}`);
    doc.moveDown();

    // Marksheet Number
    doc.fontSize(11).text(`Marksheet No: ${marksheet.marksheetNumber}`);
    doc.moveDown();

    // Subjects Table
    doc.fontSize(12).font('Helvetica-Bold').text('Subject-wise Marks:');
    doc.moveDown();

    const tableTop = doc.y;
    const tableLeft = 50;
    const colWidths = [200, 100, 100, 100];
    const headers = ['Subject', 'Max Marks', 'Obtained', 'Grade'];

    // Draw headers
    doc.fontSize(10).font('Helvetica-Bold');
    headers.forEach((header, i) => {
      doc.text(header, tableLeft + colWidths.slice(0, i).reduce((a, b) => a + b, 0), tableTop);
    });

    // Draw line
    doc.moveTo(tableLeft, tableTop + 15).lineTo(tableLeft + colWidths.reduce((a, b) => a + b, 0), tableTop + 15).stroke();

    // Draw subjects
    doc.fontSize(10).font('Helvetica');
    marksheet.subjects.forEach((subject, i) => {
      const y = tableTop + 25 + (i * 20);
      doc.text(subject.name, tableLeft, y);
      doc.text(subject.maxMarks.toString(), tableLeft + colWidths[0], y);
      doc.text(subject.marksObtained.toString(), tableLeft + colWidths[0] + colWidths[1], y);
      doc.text(subject.grade || 'N/A', tableLeft + colWidths[0] + colWidths[1] + colWidths[2], y);
    });

    // Draw bottom line
    const tableBottom = tableTop + 25 + (marksheet.subjects.length * 20);
    doc.moveTo(tableLeft, tableBottom).lineTo(tableLeft + colWidths.reduce((a, b) => a + b, 0), tableBottom).stroke();

    doc.y = tableBottom + 20;

    // Totals
    doc.fontSize(12).font('Helvetica-Bold').text('Summary:');
    doc.fontSize(11).font('Helvetica').text(`Total Marks: ${marksheet.totalMarks}`);
    doc.text(`Marks Obtained: ${marksheet.obtainedMarks}`);
    doc.text(`Percentage: ${marksheet.percentage}%`);
    doc.text(`Overall Grade: ${marksheet.overallGrade}`);
    doc.moveDown(2);

    // Issue Date
    doc.fontSize(11).text(`Date of Issue: ${new Date(marksheet.issueDate).toLocaleDateString()}`);
    doc.moveDown(2);

    // Signature
    doc.fontSize(12).text('_________________', { align: 'right' });
    doc.text('Principal/Director', { align: 'right' });

    // Generate QR Code
    const qrData = `MARKSHEET:${marksheet.marksheetNumber}|STU:${marksheet.student.name}|COURSE:${marksheet.course.name}|PERCENTAGE:${marksheet.percentage}%`;
    const qrCodeDataUrl = await QRCode.toDataURL(qrData);

    // Add QR Code to bottom right
    doc.image(qrCodeDataUrl, 450, 700, { width: 100, height: 100 });
    doc.fontSize(8).text('Scan to Verify', 465, 805, { width: 70, align: 'center' });

    doc.end();

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'generate_marksheet_pdf',
      entity: 'Marksheet',
      entityId: marksheet._id,
      details: { marksheetNumber: marksheet.marksheetNumber },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.json({ 
      success: true, 
      message: 'Marksheet PDF generated successfully',
      pdfPath: `/uploads/marksheets/marksheet-${marksheet.marksheetNumber}.pdf`
    });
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
  issueMarksheet,
  bulkGenerateCertificates,
  verifyCertificate,
  reprintCertificate,
  generateCertificatePDF,
  generateMarksheetPDF
};
