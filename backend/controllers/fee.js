const { Fee, PaymentSchedule } = require('../models/Fee');
const Admission = require('../models/Admission');
const AuditLog = require('../models/AuditLog');
const QRCode = require('qrcode');
const path = require('path');
const fs = require('fs');

// @desc    Create fee payment
// @route   POST /api/fees/payments
// @access  Private
const createFeePayment = async (req, res) => {
  try {
    const { admission, amount, paymentMethod, transactionId, dueDate } = req.body;

    const receiptNumber = `FEE${Date.now().toString().slice(-8)}`;

    // Generate QR code
    const qrCodeData = `MCIT-FEE-${receiptNumber}`;
    const uploadsDir = path.join(__dirname, '../uploads/qrcodes');
    
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const qrCodePath = path.join(uploadsDir, `fee-${receiptNumber}.png`);
    await QRCode.toFile(qrCodePath, qrCodeData);

    const fee = await Fee.create({
      admission,
      receiptNumber,
      paymentType: req.body.paymentType || 'lump_sum',
      amount,
      paymentMethod,
      transactionId,
      dueDate,
      qrCode: qrCodeData,
      receiptGenerated: true,
      receiptPath: `/uploads/qrcodes/fee-${receiptNumber}.png`,
      branch: req.user.branch,
      collectedBy: req.user.id
    });

    // Update admission fee status
    const admissionData = await Admission.findById(admission);
    if (admissionData) {
      admissionData.fees.paid += amount;
      admissionData.fees.pending -= amount;
      await admissionData.save();
    }

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'create_fee_payment',
      entity: 'Fee',
      entityId: fee._id,
      details: { receiptNumber, amount, paymentMethod },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.status(201).json({ success: true, data: fee });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all fee payments
// @route   GET /api/fees/payments
// @access  Private
const getFeePayments = async (req, res) => {
  try {
    const { status, admission, startDate, endDate } = req.query;
    
    let query = {};
    if (req.user.role !== 'super_admin') {
      query.branch = req.user.branch;
    }
    if (status) query.status = status;
    if (admission) query.admission = admission;
    if (startDate || endDate) {
      query.paymentDate = {};
      if (startDate) query.paymentDate.$gte = new Date(startDate);
      if (endDate) query.paymentDate.$lte = new Date(endDate);
    }

    const fees = await Fee.find(query)
      .populate('admission', 'enrollmentNumber')
      .populate('collectedBy', 'name')
      .sort({ paymentDate: -1 });

    res.json({ success: true, count: fees.length, data: fees });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single fee payment
// @route   GET /api/fees/payments/:id
// @access  Private
const getFeePaymentById = async (req, res) => {
  try {
    const fee = await Fee.findById(req.params.id)
      .populate('admission')
      .populate('concessionApprovedBy', 'name')
      .populate('collectedBy', 'name');

    if (!fee) {
      return res.status(404).json({ success: false, message: 'Fee payment not found' });
    }

    res.json({ success: true, data: fee });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create payment schedule
// @route   POST /api/fees/schedules
// @access  Private
const createPaymentSchedule = async (req, res) => {
  try {
    const { admission, paymentType, installments, totalAmount } = req.body;

    const schedule = await PaymentSchedule.create({
      admission,
      installments: installments.map((inst, index) => ({
        ...inst,
        installmentNumber: index + 1
      })),
      totalAmount,
      branch: req.user.branch
    });

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'create_payment_schedule',
      entity: 'PaymentSchedule',
      entityId: schedule._id,
      details: { paymentType, totalAmount },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.status(201).json({ success: true, data: schedule });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get payment schedules
// @route   GET /api/fees/schedules
// @access  Private
const getPaymentSchedules = async (req, res) => {
  try {
    const { admission } = req.query;
    
    let query = {};
    if (req.user.role !== 'super_admin') {
      query.branch = req.user.branch;
    }
    if (admission) query.admission = admission;

    const schedules = await PaymentSchedule.find(query)
      .populate('admission', 'enrollmentNumber')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: schedules.length, data: schedules });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update payment schedule
// @route   PUT /api/fees/schedules/:id
// @access  Private
const updatePaymentSchedule = async (req, res) => {
  try {
    const { installmentNumber, status, paidAmount, paidDate } = req.body;

    const schedule = await PaymentSchedule.findById(req.params.id);

    if (!schedule) {
      return res.status(404).json({ success: false, message: 'Payment schedule not found' });
    }

    const installment = schedule.installments.find(
      inst => inst.installmentNumber === installmentNumber
    );

    if (installment) {
      installment.status = status;
      if (paidAmount) installment.paidAmount = paidAmount;
      if (paidDate) installment.paidDate = paidDate;
    }

    await schedule.save();

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'update_payment_schedule',
      entity: 'PaymentSchedule',
      entityId: schedule._id,
      details: { installmentNumber, status },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.json({ success: true, data: schedule });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Request fee concession
// @route   POST /api/fees/concession-request
// @access  Private
const requestConcession = async (req, res) => {
  try {
    const { feeId, concession, reason } = req.body;

    const fee = await Fee.findById(feeId);

    if (!fee) {
      return res.status(404).json({ success: false, message: 'Fee payment not found' });
    }

    fee.concession = concession;
    fee.concessionReason = reason;

    await fee.save();

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'request_concession',
      entity: 'Fee',
      entityId: fee._id,
      details: { concession, reason },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.json({ success: true, data: fee });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Approve fee concession
// @route   PUT /api/fees/concession-approve
// @access  Private
const approveConcession = async (req, res) => {
  try {
    const { feeId, approved } = req.body;

    const fee = await Fee.findById(feeId);

    if (!fee) {
      return res.status(404).json({ success: false, message: 'Fee payment not found' });
    }

    if (approved) {
      fee.amount -= fee.concession;
      fee.concessionApprovedBy = req.user.id;
    } else {
      fee.concession = 0;
      fee.concessionReason = null;
    }

    await fee.save();

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'approve_concession',
      entity: 'Fee',
      entityId: fee._id,
      details: { approved },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.json({ success: true, data: fee });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createFeePayment,
  getFeePayments,
  getFeePaymentById,
  createPaymentSchedule,
  getPaymentSchedules,
  updatePaymentSchedule,
  requestConcession,
  approveConcession
};
