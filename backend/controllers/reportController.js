const Task = require('../models/Task');
const Leave = require('../models/Leave');
const User = require('../models/User');
const TaskUpdate = require('../models/TaskUpdate');

// @desc    Get summary stats
// @route   GET /api/reports/stats
exports.getSummaryStats = async (req, res) => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [employees, tasks, leaves, leavesToday] = await Promise.all([
    User.aggregate([
      { $group: { _id: '$role', count: { $sum: 1 }, active: { $sum: { $cond: ['$isActive', 1, 0] } } } },
    ]),
    Task.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Leave.aggregate([
      { $match: { createdAt: { $gte: startOfMonth } } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Leave.countDocuments({
      status: 'Approved',
      startDate: { $lte: now },
      endDate: { $gte: now },
    }),
  ]);

  res.json({ success: true, data: { employees, tasks, leaves, employeesOnLeaveToday: leavesToday } });
};

// @desc    Get employee report
// @route   GET /api/reports/employee/:id
exports.getEmployeeReport = async (req, res) => {
  if (req.user.role !== 'superadmin' && req.params.id !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  const [user, tasksByStatus, leaves, recentUpdates] = await Promise.all([
    User.findById(req.params.id),
    Task.aggregate([
      { $match: { userId: require('mongoose').Types.ObjectId.createFromHexString(req.params.id) } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Leave.find({ userId: req.params.id }).sort({ createdAt: -1 }).limit(10),
    TaskUpdate.find({ userId: req.params.id })
      .populate('taskId', 'taskName')
      .sort({ createdAt: -1 })
      .limit(10),
  ]);

  if (!user) {
    return res.status(404).json({ success: false, message: 'Employee not found' });
  }

  const stats = { total: 0, completed: 0 };
  tasksByStatus.forEach(({ _id, count }) => {
    stats.total += count;
    if (_id === 'Completed') stats.completed = count;
  });
  stats.completionRate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  res.json({ success: true, data: { user, tasksByStatus, stats, leaves, recentUpdates } });
};

// @desc    Get daily report
// @route   GET /api/reports/daily
exports.getDailyReport = async (req, res) => {
  const date = req.query.date ? new Date(req.query.date) : new Date();
  const start = new Date(date.setHours(0, 0, 0, 0));
  const end = new Date(date.setHours(23, 59, 59, 999));

  const [tasksCreated, updatesAdded, leavesApplied] = await Promise.all([
    Task.find({ createdAt: { $gte: start, $lte: end } }).populate('userId', 'name department'),
    TaskUpdate.find({ updateDate: { $gte: start, $lte: end } })
      .populate('taskId', 'taskName')
      .populate('userId', 'name'),
    Leave.find({ createdAt: { $gte: start, $lte: end } }).populate('userId', 'name department'),
  ]);

  res.json({ success: true, data: { date: start, tasksCreated, updatesAdded, leavesApplied } });
};

// @desc    Get weekly report
// @route   GET /api/reports/weekly
exports.getWeeklyReport = async (req, res) => {
  const startDate = req.query.startDate ? new Date(req.query.startDate) : new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const endDate = req.query.endDate ? new Date(req.query.endDate) : new Date();

  const [tasksCreated, tasksCompleted, leavesApplied, tasksByEmployee] = await Promise.all([
    Task.countDocuments({ createdAt: { $gte: startDate, $lte: endDate } }),
    Task.countDocuments({ completedAt: { $gte: startDate, $lte: endDate } }),
    Leave.countDocuments({ createdAt: { $gte: startDate, $lte: endDate } }),
    Task.aggregate([
      { $match: { createdAt: { $gte: startDate, $lte: endDate } } },
      {
        $group: {
          _id: '$userId',
          total: { $sum: 1 },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] } },
        },
      },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
      { $unwind: '$user' },
      { $project: { 'user.name': 1, 'user.department': 1, total: 1, completed: 1 } },
    ]),
  ]);

  res.json({
    success: true,
    data: { startDate, endDate, tasksCreated, tasksCompleted, leavesApplied, tasksByEmployee },
  });
};

// @desc    Get monthly report
// @route   GET /api/reports/monthly
exports.getMonthlyReport = async (req, res) => {
  const month = parseInt(req.query.month) || new Date().getMonth() + 1;
  const year = parseInt(req.query.year) || new Date().getFullYear();
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 0, 23, 59, 59);

  const [employeeStats, taskStats, leaveStats] = await Promise.all([
    User.aggregate([
      { $match: { role: 'employee', isActive: true } },
      {
        $lookup: {
          from: 'tasks',
          let: { userId: '$_id' },
          pipeline: [
            { $match: { $expr: { $eq: ['$userId', '$$userId'] }, createdAt: { $gte: start, $lte: end } } },
            { $group: { _id: '$status', count: { $sum: 1 } } },
          ],
          as: 'tasks',
        },
      },
      {
        $lookup: {
          from: 'leaves',
          let: { userId: '$_id' },
          pipeline: [
            { $match: { $expr: { $eq: ['$userId', '$$userId'] }, status: 'Approved', startDate: { $gte: start, $lte: end } } },
          ],
          as: 'leaves',
        },
      },
      { $project: { name: 1, department: 1, tasks: 1, leavesCount: { $size: '$leaves' } } },
    ]),
    Task.aggregate([{ $match: { createdAt: { $gte: start, $lte: end } } }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
    Leave.aggregate([{ $match: { createdAt: { $gte: start, $lte: end } } }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
  ]);

  res.json({ success: true, data: { month, year, employeeStats, taskStats, leaveStats } });
};

// @desc    Export report
// @route   GET /api/reports/export
exports.exportReport = async (req, res) => {
  const { type = 'tasks', format = 'xlsx', userId, startDate, endDate } = req.query;

  const dateFilter = {};
  if (startDate) dateFilter.$gte = new Date(startDate);
  if (endDate) dateFilter.$lte = new Date(endDate);

  let data = [];
  let filename = '';

  if (type === 'tasks') {
    const query = {};
    if (userId) query.userId = userId;
    if (Object.keys(dateFilter).length) query.createdAt = dateFilter;

    const tasks = await Task.find(query).populate('userId', 'name department email');
    data = tasks.map((t) => ({
      'Task Name': t.taskName,
      Employee: t.userId ? t.userId.name : 'N/A',
      Department: t.userId ? t.userId.department : 'N/A',
      Priority: t.priority,
      Status: t.status,
      'Progress (%)': t.progress,
      Category: t.category || 'N/A',
      'Start Date': t.startDate ? t.startDate.toLocaleDateString() : 'N/A',
      'Due Date': t.dueDate ? t.dueDate.toLocaleDateString() : 'N/A',
      'Completed At': t.completedAt ? t.completedAt.toLocaleDateString() : 'N/A',
      'Created At': t.createdAt.toLocaleDateString(),
    }));
    filename = `tasks_report_${Date.now()}`;
  } else if (type === 'leaves') {
    const query = {};
    if (userId) query.userId = userId;
    if (Object.keys(dateFilter).length) query.startDate = dateFilter;

    const leaves = await Leave.find(query)
      .populate('userId', 'name department email')
      .populate('approvedBy', 'name');
    data = leaves.map((l) => ({
      Employee: l.userId ? l.userId.name : 'N/A',
      Department: l.userId ? l.userId.department : 'N/A',
      'Leave Type': l.leaveType,
      'Start Date': l.startDate.toLocaleDateString(),
      'End Date': l.endDate.toLocaleDateString(),
      'Number of Days': l.numberOfDays,
      Status: l.status,
      Reason: l.reason,
      'Approved By': l.approvedBy ? l.approvedBy.name : 'N/A',
    }));
    filename = `leaves_report_${Date.now()}`;
  } else if (type === 'employees') {
    const users = await User.find({ role: 'employee' });
    data = users.map((u) => ({
      Name: u.name,
      Email: u.email,
      Department: u.department || 'N/A',
      Phone: u.phone || 'N/A',
      Status: u.isActive ? 'Active' : 'Inactive',
      'Sick Leave Balance': u.leaveBalance.sick,
      'Casual Leave Balance': u.leaveBalance.casual,
      'Emergency Leave Balance': u.leaveBalance.emergency,
      'WFH Balance': u.leaveBalance.wfh,
      'Joined At': u.createdAt.toLocaleDateString(),
    }));
    filename = `employees_report_${Date.now()}`;
  }

  if (format === 'xlsx') {
    const XLSX = require('xlsx');
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(data);
    XLSX.utils.book_append_sheet(wb, ws, type.charAt(0).toUpperCase() + type.slice(1));
    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

    res.setHeader('Content-Disposition', `attachment; filename="${filename}.xlsx"`);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    return res.send(buffer);
  }

  if (format === 'pdf') {
    const PDFDocument = require('pdfkit');
    const doc = new PDFDocument({ margin: 40, size: 'A4', layout: 'landscape' });

    res.setHeader('Content-Disposition', `attachment; filename="${filename}.pdf"`);
    res.setHeader('Content-Type', 'application/pdf');
    doc.pipe(res);

    doc.fontSize(18).text(`Nettworkk - ${type.charAt(0).toUpperCase() + type.slice(1)} Report`, { align: 'center' });
    doc.fontSize(10).text(`Generated: ${new Date().toLocaleString()}`, { align: 'center' });
    doc.moveDown();

    if (data.length === 0) {
      doc.text('No data found for the selected filters.');
    } else {
      const headers = Object.keys(data[0]);
      const colWidth = (doc.page.width - 80) / headers.length;

      // Header row
      doc.fontSize(8).fillColor('#ffffff');
      headers.forEach((h, i) => {
        doc.rect(40 + i * colWidth, doc.y, colWidth, 16).fill('#4f46e5');
        doc.fillColor('#ffffff').text(h, 42 + i * colWidth, doc.y - 14, { width: colWidth - 4, lineBreak: false });
      });
      doc.moveDown(0.5);

      // Data rows
      data.slice(0, 50).forEach((row, rowIdx) => {
        const rowY = doc.y;
        const bg = rowIdx % 2 === 0 ? '#f8fafc' : '#ffffff';
        headers.forEach((h, i) => {
          doc.rect(40 + i * colWidth, rowY, colWidth, 14).fill(bg);
          doc.fillColor('#0f172a').fontSize(7).text(
            String(row[h] !== undefined ? row[h] : ''),
            42 + i * colWidth,
            rowY + 2,
            { width: colWidth - 4, lineBreak: false }
          );
        });
        doc.moveDown(0.6);
      });

      if (data.length > 50) {
        doc.moveDown().fontSize(9).fillColor('#64748b').text(`Showing 50 of ${data.length} records.`);
      }
    }

    doc.end();
    return;
  }

  res.status(400).json({ success: false, message: 'Invalid export format' });
};
