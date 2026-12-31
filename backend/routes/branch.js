const express = require('express');
const router = express.Router();
const Branch = require('../models/Branch');
const { protect, requirePermission } = require('../middleware/auth');
const { PERMISSIONS } = require('../config/permissions');

// Get all branches
router.get('/', protect, requirePermission(PERMISSIONS.BRANCHES_VIEW), async (req, res) => {
  try {
    const branches = await Branch.find();
    res.json({
      success: true,
      data: branches
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get single branch
router.get('/:id', protect, requirePermission(PERMISSIONS.BRANCHES_VIEW), async (req, res) => {
  try {
    const branch = await Branch.findById(req.params.id);
    if (!branch) {
      return res.status(404).json({
        success: false,
        message: 'Branch not found'
      });
    }
    res.json({
      success: true,
      data: branch
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Create branch
router.post('/', protect, requirePermission(PERMISSIONS.BRANCHES_CREATE), async (req, res) => {
  try {
    const branch = await Branch.create(req.body);
    res.status(201).json({
      success: true,
      data: branch
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// Update branch
router.put('/:id', protect, requirePermission(PERMISSIONS.BRANCHES_UPDATE), async (req, res) => {
  try {
    const branch = await Branch.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!branch) {
      return res.status(404).json({
        success: false,
        message: 'Branch not found'
      });
    }
    res.json({
      success: true,
      data: branch
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// Delete branch
router.delete('/:id', protect, requirePermission(PERMISSIONS.BRANCHES_DELETE), async (req, res) => {
  try {
    const branch = await Branch.findByIdAndDelete(req.params.id);
    if (!branch) {
      return res.status(404).json({
        success: false,
        message: 'Branch not found'
      });
    }
    res.json({
      success: true,
      message: 'Branch deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
