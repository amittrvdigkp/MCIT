const Admission = require('../models/Admission');
const User = require('../models/User');
const Enquiry = require('../models/Enquiry');
const AuditLog = require('../models/AuditLog');
const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');
const fs = require('fs');
const path = require('path');

// @desc    Create new admission
// @route   POST /api/admissions
// @access  Private
const createAdmission = async (req, res) => {
  try {
    console.log('Creating admission with body:', req.body);
    console.log('File uploaded:', req.file);

    // Handle FormData parsing
    const body = req.body;
    
    // Parse nested fields from FormData format
    const student = body.student;
    const course = body.course;
    const batch = body.batch;
    const admissionDate = body.admissionDate;
    const status = body.status;

    // Parse nested fee structure
    const fees = {
      total: parseInt(body['fees[total]']) || 0,
      paid: parseInt(body['fees[paid]']) || 0,
      pending: parseInt(body['fees[pending]']) || 0,
      discount: parseInt(body['fees[discount]']) || 0,
      scholarship: parseInt(body['fees[scholarship]']) || 0,
      feeStructureSnapshot: {
        type: body['fees[feeStructureSnapshot][type]'] || 'lumpsum',
        numberOfInstallments: parseInt(body['fees[feeStructureSnapshot][numberOfInstallments]']) || 1
      }
    };

    // Generate enrollment number
    const enrollmentNumber = `MCIT${Date.now().toString().slice(-8)}`;

    // Get or create student user
    let studentUser;
    if (typeof student === 'string' && student) {
      // Student is sent as ID string
      studentUser = await User.findById(student);
    } else if (student && student._id) {
      // Student is sent as object with _id
      studentUser = await User.findById(student._id);
    } else if (body.name && body.email && body.password) {
      // Create new student from enquiry fields
      studentUser = await User.create({
        name: body.name,
        email: body.email,
        phone: body.phone,
        password: body.password,
        role: 'student',
        branch: req.user.branch
      });
    } else {
      return res.status(400).json({ success: false, message: 'Student information is required' });
    }

    // Handle photo upload
    const photoPath = req.file ? `/uploads/photos/${req.file.filename}` : '';

    const admission = await Admission.create({
      enrollmentNumber,
      student: studentUser._id,
      course,
      batch,
      admissionDate,
      fees,
      documents: {
        photo: photoPath
      },
      status,
      branch: req.user.branch,
      admittedBy: req.user.id
    });

    // Update student's admission history
    await User.findByIdAndUpdate(studentUser._id, {
      $push: { admissionHistory: admission._id }
    });

    // Update batch enrolled count
    const Batch = require('../models/Batch');
    await Batch.findByIdAndUpdate(batch, { $inc: { enrolledCount: 1 } });

    // If from enquiry, update enquiry status
    if (req.body.enquiryId) {
      await Enquiry.findByIdAndUpdate(req.body.enquiryId, {
        status: 'converted',
        convertedToAdmission: admission._id
      });
    }

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'create_admission',
      entity: 'Admission',
      entityId: admission._id,
      details: { enrollmentNumber, student: studentUser.name },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.status(201).json({ success: true, data: admission });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all admissions
// @route   GET /api/admissions
// @access  Private
const getAdmissions = async (req, res) => {
  try {
    const { status, course, batch, startDate, endDate } = req.query;
    
    let query = {};
    if (req.user.role !== 'super_admin') {
      query.branch = req.user.branch;
    }
    if (status) query.status = status;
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
      .populate('batch', 'batchName schedule')
      .populate('branch', 'name')
      .sort({ admissionDate: -1 });

    res.json({ success: true, count: admissions.length, data: admissions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single admission
// @route   GET /api/admissions/:id
// @access  Private
const getAdmissionById = async (req, res) => {
  try {
    const admission = await Admission.findById(req.params.id)
      .populate('student', 'name email phone avatar')
      .populate('course', 'name code duration fees syllabus')
      .populate('batch', 'batchName schedule faculty room')
      .populate('referralBy', 'name email')
      .populate('branch', 'name')
      .populate('admittedBy', 'name');

    if (!admission) {
      return res.status(404).json({ success: false, message: 'Admission not found' });
    }

    res.json({ success: true, data: admission });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update admission
// @route   PUT /api/admissions/:id
// @access  Private
const updateAdmission = async (req, res) => {
  try {
    const admission = await Admission.findById(req.params.id);

    if (!admission) {
      return res.status(404).json({ success: false, message: 'Admission not found' });
    }

    Object.assign(admission, req.body);
    await admission.save();

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'update_admission',
      entity: 'Admission',
      entityId: admission._id,
      details: req.body,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.json({ success: true, data: admission });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete admission
// @route   DELETE /api/admissions/:id
// @access  Private
const deleteAdmission = async (req, res) => {
  try {
    const admission = await Admission.findById(req.params.id);

    if (!admission) {
      return res.status(404).json({ success: false, message: 'Admission not found' });
    }

    // Update batch enrolled count
    const Batch = require('../models/Batch');
    await Batch.findByIdAndUpdate(admission.batch, { $inc: { enrolledCount: -1 } });

    await admission.deleteOne();

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'delete_admission',
      entity: 'Admission',
      entityId: admission._id,
      details: { enrollmentNumber: admission.enrollmentNumber },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.json({ success: true, message: 'Admission deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Generate admission fee receipt
// @route   POST /api/admissions/:id/receipt
// @access  Private
const generateReceipt = async (req, res) => {
  try {
    const admission = await Admission.findById(req.params.id)
      .populate('student', 'name email phone')
      .populate('course', 'name code')
      .populate('branch', 'name address');

    if (!admission) {
      return res.status(404).json({ success: false, message: 'Admission not found' });
    }

    const receiptNumber = `REC${Date.now().toString().slice(-8)}`;
    const uploadsDir = path.join(__dirname, '../uploads/receipts');
    
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const receiptPath = path.join(uploadsDir, `${receiptNumber}.pdf`);

    // Generate QR code
    const qrCodeData = `MCIT-RECEIPT-${receiptNumber}`;
    const qrCodePath = path.join(uploadsDir, `qr-${receiptNumber}.png`);
    await QRCode.toFile(qrCodePath, qrCodeData);

    // Create PDF
    const doc = new PDFDocument();
    doc.pipe(fs.createWriteStream(receiptPath));

    // Header
    doc.fontSize(20).text('MCIT Institute', { align: 'center' });
    doc.fontSize(12).text(admission.branch.address?.city || '', { align: 'center' });
    doc.moveDown();

    // Receipt details
    doc.fontSize(16).text('ADMISSION FEE RECEIPT', { align: 'center' });
    doc.moveDown();

    doc.fontSize(12);
    doc.text(`Receipt No: ${receiptNumber}`);
    doc.text(`Date: ${new Date().toLocaleDateString()}`);
    doc.text(`Enrollment No: ${admission.enrollmentNumber}`);
    doc.moveDown();

    doc.text(`Student Name: ${admission.student.name}`);
    doc.text(`Course: ${admission.course.name}`);
    doc.text(`Total Fees: ₹${admission.fees.total}`);
    doc.text(`Paid: ₹${req.body.amount || admission.fees.paid}`);
    doc.text(`Pending: ₹${admission.fees.pending}`);
    doc.moveDown();

    // Add QR code
    if (fs.existsSync(qrCodePath)) {
      doc.image(qrCodePath, 450, 100, { width: 100 });
    }

    doc.end();

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'generate_receipt',
      entity: 'Admission',
      entityId: admission._id,
      details: { receiptNumber },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.json({ 
      success: true, 
      message: 'Receipt generated successfully',
      receiptPath: `/uploads/receipts/${receiptNumber}.pdf`,
      receiptNumber 
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Request discount
// @route   POST /api/admissions/:id/discount-request
// @access  Private
const requestDiscount = async (req, res) => {
  try {
    const { discount, reason } = req.body;

    const admission = await Admission.findById(req.params.id);

    if (!admission) {
      return res.status(404).json({ success: false, message: 'Admission not found' });
    }

    admission.discountApproval = {
      requested: true,
      reason
    };

    await admission.save();

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'request_discount',
      entity: 'Admission',
      entityId: admission._id,
      details: { discount, reason },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.json({ success: true, data: admission });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Approve discount
// @route   PUT /api/admissions/:id/discount-approve
// @access  Private
const approveDiscount = async (req, res) => {
  try {
    const { approved, discountAmount } = req.body;

    const admission = await Admission.findById(req.params.id);

    if (!admission) {
      return res.status(404).json({ success: false, message: 'Admission not found' });
    }

    if (approved) {
      admission.fees.discount = discountAmount;
      admission.fees.total -= discountAmount;
      admission.discountApproval = {
        requested: true,
        approvedBy: req.user.id,
        approvedAt: Date.now()
      };
    } else {
      admission.discountApproval.requested = false;
    }

    await admission.save();

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'approve_discount',
      entity: 'Admission',
      entityId: admission._id,
      details: { approved, discountAmount },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.json({ success: true, data: admission });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createAdmission,
  getAdmissions,
  getAdmissionById,
  updateAdmission,
  deleteAdmission,
  generateReceipt,
  requestDiscount,
  approveDiscount
};
