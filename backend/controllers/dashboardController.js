const mongoose = require('mongoose');
const Task = require('../models/Task');
const Leave = require('../models/Leave');
const User = require('../models/User');
const TaskUpdate = require('../models/TaskUpdate');

// @desc    Get dashboard stats
// @route   GET /api/dashboard/stats
exports.getStats = async (req, res) => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  if (req.user.role === 'superadmin') {
    // Admin dashboard stats
    const [
      totalEmployees,
      activeEmployees,
      employeesOnLeaveToday,
      totalOpenTasks,
      completedTasksThisMonth,
      pendingLeaves,
      overdueTasksCount,
      tasksByStatus,
      tasksByPriority,
    ] = await Promise.all([
      User.countDocuments({ role: 'employee' }),
      User.countDocuments({ role: 'employee', isActive: true }),
      Leave.countDocuments({
        status: 'Approved',
        startDate: { $lte: now },
        endDate: { $gte: now },
      }),
      Task.countDocuments({ status: { $nin: ['Completed'] } }),
      Task.countDocuments({
        status: 'Completed',
        completedAt: { $gte: startOfMonth, $lte: endOfMonth },
      }),
      Leave.find({ status: 'Pending' })
        .populate('userId', 'name email department avatar')
        .sort({ createdAt: -1 })
        .limit(5),
      Task.countDocuments({
        dueDate: { $lt: now },
        status: { $nin: ['Completed'] },
      }),
      Task.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Task.aggregate([
        { $group: { _id: '$priority', count: { $sum: 1 } } },
      ]),
    ]);

    // Monthly task completion trend (last 6 months)
    const monthlyTrend = [];
    for (let i = 5; i >= 0; i--) {
      const mStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const mEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
      const completed = await Task.countDocuments({
        status: 'Completed',
        completedAt: { $gte: mStart, $lte: mEnd },
      });
      const created = await Task.countDocuments({
        createdAt: { $gte: mStart, $lte: mEnd },
      });
      monthlyTrend.push({
        month: mStart.toLocaleString('default', { month: 'short' }),
        completed,
        created,
      });
    }

    return res.json({
      success: true,
      data: {
        totalEmployees,
        activeEmployees,
        employeesOnLeaveToday,
        totalOpenTasks,
        completedTasksThisMonth,
        pendingLeaveRequests: pendingLeaves,
        overdueTasksCount,
        tasksByStatus,
        tasksByPriority,
        monthlyTrend,
      },
    });
  }

  // Employee dashboard stats
  const userId = req.user._id;

  const [
    totalTasks,
    tasksByStatus,
    upcomingDueTasks,
    recentUpdates,
  ] = await Promise.all([
    Task.countDocuments({ userId }),
    Task.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(userId) } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Task.find({
      userId,
      dueDate: { $gte: now, $lte: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000) },
      status: { $nin: ['Completed'] },
    })
      .sort({ dueDate: 1 })
      .limit(5),
    TaskUpdate.find({ userId })
      .populate('taskId', 'taskName')
      .sort({ createdAt: -1 })
      .limit(5),
  ]);

  const stats = {
    completedTasks: 0,
    inProgressTasks: 0,
    notStartedTasks: 0,
    onHoldTasks: 0,
  };
  tasksByStatus.forEach(({ _id, count }) => {
    if (_id === 'Completed') stats.completedTasks = count;
    if (_id === 'In Progress') stats.inProgressTasks = count;
    if (_id === 'Not Started') stats.notStartedTasks = count;
    if (_id === 'On Hold') stats.onHoldTasks = count;
  });

  const user = await User.findById(userId).select('leaveBalance');

  res.json({
    success: true,
    data: {
      totalTasks,
      ...stats,
      leaveBalance: user.leaveBalance,
      upcomingDueTasks,
      recentUpdates,
    },
  });
};
