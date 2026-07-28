const IDCard = require('../models/IDCard');
const Admission = require('../models/Admission');
const AuditLog = require('../models/AuditLog');
const QRCode = require('qrcode');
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

module.exports = {
  createIDCard,
  getIDCards,
  getIDCardById,
  updateIDCard,
  bulkGenerateIDCards,
  reportLostCard,
  renewIDCard
};
