const Leave = require('../models/Leave');
const User = require('../models/User');
const Notification = require('../models/Notification');

// @desc    Get leaves
// @route   GET /api/leaves
exports.getLeaves = async (req, res) => {
  const { status, leaveType, userId, startDate, endDate, page = 1, limit = 20 } = req.query;

  const query = {};

  if (req.user.role !== 'superadmin') {
    query.userId = req.user._id;
  } else if (userId) {
    query.userId = userId;
  }

  if (status) query.status = status;
  if (leaveType) query.leaveType = leaveType;
  if (startDate || endDate) {
    query.startDate = {};
    if (startDate) query.startDate.$gte = new Date(startDate);
    if (endDate) query.startDate.$lte = new Date(endDate);
  }

  const total = await Leave.countDocuments(query);
  const leaves = await Leave.find(query)
    .populate('userId', 'name email department avatar')
    .populate('approvedBy', 'name')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  res.json({ success: true, count: leaves.length, total, data: leaves });
};

// @desc    Get single leave
// @route   GET /api/leaves/:id
exports.getLeaveById = async (req, res) => {
  const leave = await Leave.findById(req.params.id)
    .populate('userId', 'name email department')
    .populate('approvedBy', 'name');

  if (!leave) {
    return res.status(404).json({ success: false, message: 'Leave not found' });
  }

  if (
    req.user.role !== 'superadmin' &&
    leave.userId._id.toString() !== req.user._id.toString()
  ) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  res.json({ success: true, data: leave });
};

// @desc    Apply for leave
// @route   POST /api/leaves
exports.applyLeave = async (req, res) => {
  const { leaveType, startDate, endDate, reason } = req.body;

  // Check for overlapping leaves
  const overlap = await Leave.findOne({
    userId: req.user._id,
    status: { $in: ['Pending', 'Approved'] },
    $or: [
      { startDate: { $lte: new Date(endDate), $gte: new Date(startDate) } },
      { endDate: { $lte: new Date(endDate), $gte: new Date(startDate) } },
    ],
  });

  if (overlap) {
    return res.status(400).json({
      success: false,
      message: 'You already have a leave application for overlapping dates',
    });
  }

  const leave = await Leave.create({
    userId: req.user._id,
    leaveType,
    startDate,
    endDate,
    reason,
  });

  // Notify all superadmins
  const admins = await User.find({ role: 'superadmin', isActive: true });
  const notifications = admins.map((admin) => ({
    userId: admin._id,
    title: 'New Leave Request',
    message: `${req.user.name} has applied for ${leaveType} from ${new Date(startDate).toDateString()} to ${new Date(endDate).toDateString()}`,
    type: 'new_leave_request',
    relatedId: leave._id,
  }));
  await Notification.insertMany(notifications);

  const populatedLeave = await Leave.findById(leave._id).populate(
    'userId',
    'name email department'
  );

  res.status(201).json({ success: true, data: populatedLeave });
};

// @desc    Update leave status (admin)
// @route   PUT /api/leaves/:id/status
exports.updateLeaveStatus = async (req, res) => {
  const { status, rejectionReason } = req.body;

  if (!['Approved', 'Rejected'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid status' });
  }

  const leave = await Leave.findById(req.params.id).populate(
    'userId',
    'name email leaveBalance'
  );

  if (!leave) {
    return res.status(404).json({ success: false, message: 'Leave not found' });
  }

  if (leave.status !== 'Pending') {
    return res.status(400).json({
      success: false,
      message: 'Only pending leaves can be updated',
    });
  }

  if (status === 'Approved') {
    // Deduct leave balance
    const employee = await User.findById(leave.userId._id);
    const typeMap = {
      'Sick Leave': 'sick',
      'Casual Leave': 'casual',
      'Emergency Leave': 'emergency',
      'Work From Home': 'wfh',
    };
    const balanceKey = typeMap[leave.leaveType];
    if (balanceKey && employee.leaveBalance[balanceKey] < leave.numberOfDays) {
      return res.status(400).json({
        success: false,
        message: `Insufficient ${leave.leaveType} balance`,
      });
    }
    if (balanceKey) {
      employee.leaveBalance[balanceKey] -= leave.numberOfDays;
      await employee.save();
    }
  }

  leave.status = status;
  leave.approvedBy = req.user._id;
  leave.approvedAt = new Date();
  if (status === 'Rejected' && rejectionReason) {
    leave.rejectionReason = rejectionReason;
  }
  await leave.save();

  // Notify the employee
  await Notification.create({
    userId: leave.userId._id,
    title: `Leave ${status}`,
    message:
      status === 'Approved'
        ? `Your ${leave.leaveType} request has been approved.`
        : `Your ${leave.leaveType} request has been rejected. ${rejectionReason ? 'Reason: ' + rejectionReason : ''}`,
    type: status === 'Approved' ? 'leave_approved' : 'leave_rejected',
    relatedId: leave._id,
  });

  res.json({ success: true, data: leave });
};

// @desc    Update leave details (employee, pending only)
// @route   PUT /api/leaves/:id
exports.updateLeave = async (req, res) => {
  const leave = await Leave.findById(req.params.id);

  if (!leave) {
    return res.status(404).json({ success: false, message: 'Leave not found' });
  }

  if (leave.userId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  if (leave.status !== 'Pending') {
    return res.status(400).json({
      success: false,
      message: 'Only pending leaves can be edited',
    });
  }

  const { leaveType, startDate, endDate, reason } = req.body;
  if (leaveType) leave.leaveType = leaveType;
  if (startDate) leave.startDate = startDate;
  if (endDate) leave.endDate = endDate;
  if (reason) leave.reason = reason;

  await leave.save();
  res.json({ success: true, data: leave });
};

// @desc    Delete leave
// @route   DELETE /api/leaves/:id
exports.deleteLeave = async (req, res) => {
  const leave = await Leave.findById(req.params.id);

  if (!leave) {
    return res.status(404).json({ success: false, message: 'Leave not found' });
  }

  // Employees can only delete pending leaves
  if (req.user.role !== 'superadmin') {
    if (leave.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    if (leave.status !== 'Pending') {
      return res.status(400).json({
        success: false,
        message: 'Only pending leaves can be deleted',
      });
    }
  }

  await leave.deleteOne();
  res.json({ success: true, message: 'Leave deleted successfully' });
};
