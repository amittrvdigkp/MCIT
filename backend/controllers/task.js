const Task = require('../models/Task');
const AuditLog = require('../models/AuditLog');

// @desc    Create task
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res) => {
  try {
    const { title, description, type, assignedTo, batch, course, dueDate, priority, attachments } = req.body;

    const task = await Task.create({
      title,
      description,
      type,
      assignedBy: req.user.id,
      assignedTo,
      batch,
      course,
      dueDate,
      priority,
      attachments,
      branch: req.user.branch
    });

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'create_task',
      entity: 'Task',
      entityId: task._id,
      details: { title, assignedTo },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.status(201).json({ success: true, data: task });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all tasks
// @route   GET /api/tasks
// @access  Private
const getTasks = async (req, res) => {
  try {
    const { status, priority, batch, assignedTo, startDate, endDate } = req.query;
    
    let query = {};
    if (req.user.role !== 'super_admin' && req.user.role !== 'branch_admin') {
      query.branch = req.user.branch;
    }
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (batch) query.batch = batch;
    if (assignedTo) query.assignedTo = assignedTo;
    if (startDate || endDate) {
      query.dueDate = {};
      if (startDate) query.dueDate.$gte = new Date(startDate);
      if (endDate) query.dueDate.$lte = new Date(endDate);
    }

    const tasks = await Task.find(query)
      .populate('assignedBy', 'name email')
      .populate('assignedTo', 'name email')
      .populate('batch', 'batchName')
      .populate('course', 'name')
      .sort({ dueDate: 1 });

    res.json({ success: true, count: tasks.length, data: tasks });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get my tasks
// @route   GET /api/tasks/my-tasks
// @access  Private
const getMyTasks = async (req, res) => {
  try {
    const { status } = req.query;
    
    let query = { assignedTo: req.user.id };
    if (status) query.status = status;

    const tasks = await Task.find(query)
      .populate('assignedBy', 'name email')
      .populate('batch', 'batchName')
      .populate('course', 'name')
      .sort({ dueDate: 1 });

    res.json({ success: true, count: tasks.length, data: tasks });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get tasks by batch
// @route   GET /api/tasks/batch/:batchId
// @access  Private
const getTasksByBatch = async (req, res) => {
  try {
    const tasks = await Task.find({ batch: req.params.batchId })
      .populate('assignedBy', 'name email')
      .populate('assignedTo', 'name email')
      .populate('course', 'name')
      .sort({ dueDate: 1 });

    res.json({ success: true, count: tasks.length, data: tasks });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single task
// @route   GET /api/tasks/:id
// @access  Private
const getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedBy', 'name email')
      .populate('assignedTo', 'name email')
      .populate('batch', 'batchName')
      .populate('course', 'name')
      .populate('feedback.givenBy', 'name');

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    res.json({ success: true, data: task });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    Object.assign(task, req.body);
    await task.save();

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'update_task',
      entity: 'Task',
      entityId: task._id,
      details: req.body,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.json({ success: true, data: task });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    await task.deleteOne();

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'delete_task',
      entity: 'Task',
      entityId: task._id,
      details: { title: task.title },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.json({ success: true, message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Submit task
// @route   POST /api/tasks/:id/submit
// @access  Private
const submitTask = async (req, res) => {
  try {
    const { files, screenshots, text } = req.body;

    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    task.submission = {
      files,
      screenshots,
      text,
      submittedAt: Date.now()
    };
    task.status = 'submitted';

    await task.save();

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'submit_task',
      entity: 'Task',
      entityId: task._id,
      details: {},
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.json({ success: true, data: task });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Provide feedback on task
// @route   POST /api/tasks/:id/feedback
// @access  Private
const provideFeedback = async (req, res) => {
  try {
    const { rating, comments } = req.body;

    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    task.feedback = {
      rating,
      comments,
      givenAt: Date.now(),
      givenBy: req.user.id
    };
    task.status = 'completed';

    await task.save();

    // Log audit
    await AuditLog.create({
      user: req.user.id,
      action: 'provide_task_feedback',
      entity: 'Task',
      entityId: task._id,
      details: { rating },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      branch: req.user.branch
    });

    res.json({ success: true, data: task });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  submitTask,
  provideFeedback,
  getMyTasks,
  getTasksByBatch
};
