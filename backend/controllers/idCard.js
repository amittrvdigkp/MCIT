const IDCard = require('../models/IDCard');
const Admission = require('../models/Admission');
const AuditLog = require('../models/AuditLog');
const QRCode = require('qrcode');
const PDFDocument = require('pdfkit');
const path = require('path');
const fs = require('fs');

// @desc    Create ID card
// @route   POST /api/idcards
// @access  Private
const createIDCard = async (req, res) => {
  try {
    const { student, admission, course, batch, expiryDate, template, photo, fields } = req.body;

    const cardNumber = `ID${Date.now().toString().slice(-8)}`;

    // Generate QR code
    const uploadsDir = path.join(__dirname, '../uploads/idcards');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const qrCodeData = `MCIT-ID-${cardNumber}`;
    const qrCodePath = path.join(uploadsDir, `qr-${cardNumber}.png`);
    await QRCode.toFile(qrCodePath, qrCodeData);

    const idCard = await IDCard.create({
      cardNumber,
      student,
      admission,
      course,
      batch,
      expiryDate,
      template,
      photo,
      fields,
      qrCode: qrCodeData,
      barcode: cardNumber,
      branch: req.user.branch,
      issuedBy: req.user.id
    });

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'create_idcard',
      entity: 'IDCard',
      entityId: idCard._id,
      details: { cardNumber },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.status(201).json({ success: true, data: idCard });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all ID cards
// @route   GET /api/idcards
// @access  Private
const getIDCards = async (req, res) => {
  try {
    const { batch, status } = req.query;
    
    let query = {};
    if (req.user.role !== 'super_admin') {
      query.branch = req.user.branch;
    }
    if (batch) query.batch = batch;
    if (status) query.status = status;

    const idCards = await IDCard.find(query)
      .populate('student', 'name email')
      .populate('course', 'name')
      .populate('batch', 'batchName')
      .sort({ issueDate: -1 });

    res.json({ success: true, count: idCards.length, data: idCards });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single ID card
// @route   GET /api/idcards/:id
// @access  Private
const getIDCardById = async (req, res) => {
  try {
    const idCard = await IDCard.findById(req.params.id)
      .populate('student', 'name email phone')
      .populate('course', 'name')
      .populate('batch', 'batchName')
      .populate('issuedBy', 'name');

    if (!idCard) {
      return res.status(404).json({ success: false, message: 'ID Card not found' });
    }

    res.json({ success: true, data: idCard });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update ID card
// @route   PUT /api/idcards/:id
// @access  Private
const updateIDCard = async (req, res) => {
  try {
    const idCard = await IDCard.findById(req.params.id);

    if (!idCard) {
      return res.status(404).json({ success: false, message: 'ID Card not found' });
    }

    Object.assign(idCard, req.body);
    await idCard.save();

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'update_idcard',
      entity: 'IDCard',
      entityId: idCard._id,
      details: req.body,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.json({ success: true, data: idCard });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Bulk generate ID cards
// @route   POST /api/idcards/bulk
// @access  Private
const bulkGenerateIDCards = async (req, res) => {
  try {
    const { batch, expiryDate, template } = req.body;

    const admissions = await Admission.find({ batch, status: 'active' });

    const idCards = [];
    for (const admission of admissions) {
      const cardNumber = `ID${Date.now().toString().slice(-8)}${Math.random().toString(36).substr(2, 4).toUpperCase()}`;

      const idCard = await IDCard.create({
        cardNumber,
        student: admission.student,
        admission: admission._id,
        course: admission.course,
        batch: admission.batch,
        expiryDate,
        template,
        barcode: cardNumber,
        branch: req.user.branch,
        issuedBy: req.user.id
      });

      idCards.push(idCard);
    }

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'bulk_generate_idcards',
      entity: 'IDCard',
      details: { batch, count: idCards.length },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.status(201).json({ success: true, count: idCards.length, data: idCards });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Report lost ID card
// @route   POST /api/idcards/:id/report-lost
// @access  Private
const reportLostCard = async (req, res) => {
  try {
    const idCard = await IDCard.findById(req.params.id);

    if (!idCard) {
      return res.status(404).json({ success: false, message: 'ID Card not found' });
    }

    idCard.status = 'lost';
    idCard.lostReportedDate = Date.now();

    await idCard.save();

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'report_lost_idcard',
      entity: 'IDCard',
      entityId: idCard._id,
      details: {},
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.json({ success: true, data: idCard });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Renew ID card
// @route   POST /api/idcards/:id/renew
// @access  Private
const renewIDCard = async (req, res) => {
  try {
    const { newExpiryDate } = req.body;

    const idCard = await IDCard.findById(req.params.id);

    if (!idCard) {
      return res.status(404).json({ success: false, message: 'ID Card not found' });
    }

    idCard.expiryDate = newExpiryDate;
    idCard.status = 'active';
    idCard.renewalReminderSent = false;

    await idCard.save();

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'renew_idcard',
      entity: 'IDCard',
      entityId: idCard._id,
      details: { newExpiryDate },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.json({ success: true, data: idCard });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Generate ID card PDF
// @route   GET /api/idcards/:id/pdf
// @access  Private
const generateIDCardPDF = async (req, res) => {
  try {
    const idCard = await IDCard.findById(req.params.id)
      .populate('student', 'name email phone')
      .populate('course', 'name')
      .populate('batch', 'batchName')
      .populate('branch', 'name address');

    if (!idCard) {
      return res.status(404).json({ success: false, message: 'ID Card not found' });
    }

    // Get admission to fetch student photo
    const Admission = require('../models/Admission');
    const admission = await Admission.findOne({ student: idCard.student._id });

    const uploadsDir = path.join(__dirname, '../uploads/idcards');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const pdfPath = path.join(uploadsDir, `idcard-${idCard.cardNumber}.pdf`);

    // Create PDF (ID card size)
    const doc = new PDFDocument({ size: [300, 480], margin: 10 });
    doc.pipe(fs.createWriteStream(pdfPath));

    // Border
    doc.rect(5, 5, 290, 470).stroke();

    // Header
    doc.fontSize(16).font('Helvetica-Bold').text('STUDENT ID CARD', { align: 'center' });
    doc.moveDown();

    // Institute Name
    doc.fontSize(10).text(idCard.branch.name || 'MCIT Institute', { align: 'center' });
    doc.moveDown();

    // Student Photo (if available)
    if (admission?.documents?.photo) {
      const photoPath = path.join(__dirname, '..', admission.documents.photo);
      if (fs.existsSync(photoPath)) {
        doc.image(photoPath, 100, 80, { width: 100, height: 120 });
      }
    }

    // Card Number
    doc.fontSize(8).text(`Card No: ${idCard.cardNumber}`, { align: 'center' });
    doc.moveDown();

    // Student Details
    doc.fontSize(10).font('Helvetica-Bold').text('Student Details:');
    doc.fontSize(9).font('Helvetica').text(`Name: ${idCard.student.name}`);
    doc.text(`Email: ${idCard.student.email}`);
    if (idCard.student.phone) {
      doc.text(`Phone: ${idCard.student.phone}`);
    }
    doc.moveDown();

    // Course Details
    doc.fontSize(10).font('Helvetica-Bold').text('Course Details:');
    doc.fontSize(9).font('Helvetica').text(`Course: ${idCard.course.name}`);
    if (idCard.batch) {
      doc.text(`Batch: ${idCard.batch.batchName}`);
    }
    doc.moveDown();

    // Additional Fields
    if (idCard.fields) {
      doc.fontSize(10).font('Helvetica-Bold').text('Additional Info:');
      doc.fontSize(9).font('Helvetica');
      if (idCard.fields.bloodGroup) {
        doc.text(`Blood Group: ${idCard.fields.bloodGroup}`);
      }
      if (idCard.fields.emergencyContact) {
        doc.text(`Emergency: ${idCard.fields.emergencyContact}`);
      }
      if (idCard.fields.address) {
        doc.text(`Address: ${idCard.fields.address}`);
      }
      doc.moveDown();
    }

    // Dates
    doc.fontSize(9).text(`Issue Date: ${new Date(idCard.issueDate).toLocaleDateString()}`);
    if (idCard.expiryDate) {
      doc.text(`Expiry Date: ${new Date(idCard.expiryDate).toLocaleDateString()}`);
    }
    doc.moveDown(2);

    // Generate QR Code
    const qrData = `IDCARD:${idCard.cardNumber}|STU:${idCard.student.name}|COURSE:${idCard.course.name}`;
    const qrCodeDataUrl = await QRCode.toDataURL(qrData);

    // Add QR Code to bottom
    doc.image(qrCodeDataUrl, 100, 400, { width: 100, height: 100 });
    doc.fontSize(8).text('Scan to Verify', 115, 505, { width: 70, align: 'center' });

    // Footer
    doc.fontSize(8).text('This card is property of the institute.', { align: 'center' });
    doc.text('If found, please return to the institute.', { align: 'center' });

    doc.end();

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'generate_idcard_pdf',
      entity: 'IDCard',
      entityId: idCard._id,
      details: { cardNumber: idCard.cardNumber },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.json({ 
      success: true, 
      message: 'ID Card PDF generated successfully',
      pdfPath: `/uploads/idcards/idcard-${idCard.cardNumber}.pdf`
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createIDCard,
  getIDCards,
  getIDCardById,
  updateIDCard,
  bulkGenerateIDCards,
  reportLostCard,
  renewIDCard,
  generateIDCardPDF
};
