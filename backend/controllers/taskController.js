const mongoose = require('mongoose');
const Task = require('../models/Task');
const TaskUpdate = require('../models/TaskUpdate');

// @desc    Get tasks
// @route   GET /api/tasks
exports.getTasks = async (req, res) => {
  const {
    status,
    priority,
    userId,
    search,
    startDate,
    endDate,
    page = 1,
    limit = 20,
  } = req.query;

  const query = {};

  // Employees see only their own tasks
  if (req.user.role !== 'superadmin') {
    query.userId = req.user._id;
  } else if (userId) {
    query.userId = userId;
  }

  if (status) query.status = status;
  if (priority) query.priority = priority;
  if (search) query.taskName = { $regex: search, $options: 'i' };
  if (startDate || endDate) {
    query.createdAt = {};
    if (startDate) query.createdAt.$gte = new Date(startDate);
    if (endDate) query.createdAt.$lte = new Date(endDate);
  }

  const total = await Task.countDocuments(query);
  const tasks = await Task.find(query)
    .populate('userId', 'name email department avatar')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  res.json({
    success: true,
    count: tasks.length,
    total,
    pages: Math.ceil(total / limit),
    data: tasks,
  });
};

// @desc    Get single task
// @route   GET /api/tasks/:id
exports.getTaskById = async (req, res) => {
  const task = await Task.findById(req.params.id).populate(
    'userId',
    'name email department'
  );

  if (!task) {
    return res.status(404).json({ success: false, message: 'Task not found' });
  }

  // Employees can only see own tasks
  if (
    req.user.role !== 'superadmin' &&
    task.userId._id.toString() !== req.user._id.toString()
  ) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  res.json({ success: true, data: task });
};

// @desc    Create task
// @route   POST /api/tasks
exports.createTask = async (req, res) => {
  req.body.userId = req.user._id;

  const task = await Task.create(req.body);

  res.status(201).json({ success: true, data: task });
};

// @desc    Update task
// @route   PUT /api/tasks/:id
exports.updateTask = async (req, res) => {
  let task = await Task.findById(req.params.id);

  if (!task) {
    return res.status(404).json({ success: false, message: 'Task not found' });
  }

  if (
    req.user.role !== 'superadmin' &&
    task.userId.toString() !== req.user._id.toString()
  ) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  const allowedFields = [
    'taskName', 'description', 'priority', 'category', 'status', 'progress',
    'startDate', 'dueDate',
  ];
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) task[field] = req.body[field];
  });

  await task.save();

  res.json({ success: true, data: task });
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
exports.deleteTask = async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    return res.status(404).json({ success: false, message: 'Task not found' });
  }

  if (
    req.user.role !== 'superadmin' &&
    task.userId.toString() !== req.user._id.toString()
  ) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  await task.deleteOne();
  await TaskUpdate.deleteMany({ taskId: task._id });

  res.json({ success: true, message: 'Task deleted successfully' });
};

// @desc    Add task update
// @route   POST /api/tasks/:id/updates
exports.addTaskUpdate = async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    return res.status(404).json({ success: false, message: 'Task not found' });
  }

  if (
    req.user.role !== 'superadmin' &&
    task.userId.toString() !== req.user._id.toString()
  ) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  const update = await TaskUpdate.create({
    taskId: task._id,
    userId: req.user._id,
    progress: req.body.progress,
    notes: req.body.notes,
    updateDate: req.body.updateDate || new Date(),
  });

  // Update task progress and status
  task.progress = req.body.progress;
  if (req.body.progress === 100) {
    task.status = 'Completed';
    task.completedAt = new Date();
  } else if (req.body.progress > 0 && task.status === 'Not Started') {
    task.status = 'In Progress';
  }
  await task.save();

  res.status(201).json({ success: true, data: { task, update } });
};

// @desc    Get task updates
// @route   GET /api/tasks/:id/updates
exports.getTaskUpdates = async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    return res.status(404).json({ success: false, message: 'Task not found' });
  }

  if (
    req.user.role !== 'superadmin' &&
    task.userId.toString() !== req.user._id.toString()
  ) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  const updates = await TaskUpdate.find({ taskId: req.params.id })
    .populate('userId', 'name')
    .sort({ updateDate: -1 });

  res.json({ success: true, count: updates.length, data: updates });
};
