const User = require('../models/User');
const Task = require('../models/Task');
const Leave = require('../models/Leave');

// @desc    Get all users
// @route   GET /api/users
exports.getAllUsers = async (req, res) => {
  const { search, department, role, isActive, page = 1, limit = 20 } = req.query;

  const query = {};
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }
  if (department) query.department = department;
  if (role) query.role = role;
  if (isActive !== undefined) query.isActive = isActive === 'true';

  const total = await User.countDocuments(query);
  const users = await User.find(query)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  res.json({
    success: true,
    count: users.length,
    total,
    pages: Math.ceil(total / limit),
    data: users,
  });
};

// @desc    Get single user
// @route   GET /api/users/:id
exports.getUserById = async (req, res) => {
  // Employees can only see their own profile
  if (req.user.role !== 'superadmin' && req.params.id !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  res.json({ success: true, data: user });
};

// @desc    Create user
// @route   POST /api/users
exports.createUser = async (req, res) => {
  const { name, email, password, role, department, phone } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res
      .status(400)
      .json({ success: false, message: 'Email already in use' });
  }

  const user = await User.create({
    name,
    email,
    password: password || 'Employee@123',
    role: role || 'employee',
    department,
    phone,
  });

  res.status(201).json({ success: true, data: user });
};

// @desc    Update user
// @route   PUT /api/users/:id
exports.updateUser = async (req, res) => {
  const allowedFields = [
    'name', 'email', 'department', 'phone', 'role', 'isActive', 'leaveBalance', 'avatar',
  ];

  const updateData = {};
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) updateData[field] = req.body[field];
  });

  const user = await User.findByIdAndUpdate(req.params.id, updateData, {
    new: true,
    runValidators: true,
  });

  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  res.json({ success: true, data: user });
};

// @desc    Deactivate user
// @route   DELETE /api/users/:id
exports.deleteUser = async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { isActive: false },
    { new: true }
  );

  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  res.json({ success: true, message: 'User deactivated successfully' });
};

// @desc    Get user stats
// @route   GET /api/users/:id/stats
exports.getUserStats = async (req, res) => {
  const userId = req.params.id;

  if (req.user.role !== 'superadmin' && userId !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  const [taskStats, leaveStats] = await Promise.all([
    Task.aggregate([
      { $match: { userId: require('mongoose').Types.ObjectId.createFromHexString(userId) } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Leave.find({
      userId,
      status: 'Approved',
      startDate: {
        $gte: new Date(new Date().getFullYear(), 0, 1),
      },
    }),
  ]);

  const stats = {
    totalTasks: 0,
    completedTasks: 0,
    inProgressTasks: 0,
    notStartedTasks: 0,
    onHoldTasks: 0,
    completionRate: 0,
    leavesTakenThisYear: leaveStats.length,
  };

  taskStats.forEach(({ _id, count }) => {
    stats.totalTasks += count;
    if (_id === 'Completed') stats.completedTasks = count;
    if (_id === 'In Progress') stats.inProgressTasks = count;
    if (_id === 'Not Started') stats.notStartedTasks = count;
    if (_id === 'On Hold') stats.onHoldTasks = count;
  });

  stats.completionRate =
    stats.totalTasks > 0
      ? Math.round((stats.completedTasks / stats.totalTasks) * 100)
      : 0;

  res.json({ success: true, data: stats });
};
