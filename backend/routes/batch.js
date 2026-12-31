const express = require('express');
const router = express.Router();
const Batch = require('../models/Batch');
const { protect, requirePermission } = require('../middleware/auth');
const { PERMISSIONS } = require('../config/permissions');

// Get all batches
router.get('/', protect, requirePermission(PERMISSIONS.BATCHES_VIEW), async (req, res) => {
  try {
    const batches = await Batch.find()
      .populate('course')
      .populate('faculty')
      .populate('branch');
    res.json({
      success: true,
      data: batches
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get single batch
router.get('/:id', protect, requirePermission(PERMISSIONS.BATCHES_VIEW), async (req, res) => {
  try {
    const batch = await Batch.findById(req.params.id)
      .populate('course')
      .populate('faculty')
      .populate('branch');
    if (!batch) {
      return res.status(404).json({
        success: false,
        message: 'Batch not found'
      });
    }
    res.json({
      success: true,
      data: batch
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Create batch
router.post('/', protect, requirePermission(PERMISSIONS.BATCHES_CREATE), async (req, res) => {
  try {
    const batch = await Batch.create(req.body);
    const populatedBatch = await Batch.findById(batch._id)
      .populate('course')
      .populate('faculty')
      .populate('branch');
    res.status(201).json({
      success: true,
      data: populatedBatch
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// Update batch
router.put('/:id', protect, requirePermission(PERMISSIONS.BATCHES_UPDATE), async (req, res) => {
  try {
    const batch = await Batch.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('course')
     .populate('faculty')
     .populate('branch');
    if (!batch) {
      return res.status(404).json({
        success: false,
        message: 'Batch not found'
      });
    }
    res.json({
      success: true,
      data: batch
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// Delete batch
router.delete('/:id', protect, requirePermission(PERMISSIONS.BATCHES_DELETE), async (req, res) => {
  try {
    const batch = await Batch.findByIdAndDelete(req.params.id);
    if (!batch) {
      return res.status(404).json({
        success: false,
        message: 'Batch not found'
      });
    }
    res.json({
      success: true,
      message: 'Batch deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
