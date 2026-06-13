require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const Task = require('../models/Task');
const TaskUpdate = require('../models/TaskUpdate');
const Leave = require('../models/Leave');
const Notification = require('../models/Notification');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/nettworkk');
  console.log('MongoDB Connected');
};

const seed = async () => {
  await connectDB();

  // Clear all collections
  await Promise.all([
    User.deleteMany(),
    Task.deleteMany(),
    TaskUpdate.deleteMany(),
    Leave.deleteMany(),
    Notification.deleteMany(),
  ]);
  console.log('Collections cleared');

  // Create Super Admins
  const admins = await User.create([
    { name: 'Jasmeeta', email: 'jasmeeta@nettworkk.com', password: 'Admin@123', role: 'superadmin', department: 'Management' },
    { name: 'Himnish', email: 'himnish@nettworkk.com', password: 'Admin@123', role: 'superadmin', department: 'Management' },
    { name: 'Dave', email: 'dave@nettworkk.com', password: 'Admin@123', role: 'superadmin', department: 'Management' },
    { name: 'Yash', email: 'yash@nettworkk.com', password: 'Admin@123', role: 'superadmin', department: 'Management' },
    { name: 'Nakshatra', email: 'nakshatra@nettworkk.com', password: 'Admin@123', role: 'superadmin', department: 'Management' },
  ]);
  console.log(`Created ${admins.length} super admins`);

  // Create Employees
  const employees = await User.create([
    { name: 'Alice Johnson', email: 'alice@nettworkk.com', password: 'Employee@123', role: 'employee', department: 'Marketing', phone: '+91-9876543210' },
    { name: 'Bob Smith', email: 'bob@nettworkk.com', password: 'Employee@123', role: 'employee', department: 'Development', phone: '+91-9876543211' },
    { name: 'Carol White', email: 'carol@nettworkk.com', password: 'Employee@123', role: 'employee', department: 'Design', phone: '+91-9876543212' },
    { name: 'David Brown', email: 'david@nettworkk.com', password: 'Employee@123', role: 'employee', department: 'Marketing', phone: '+91-9876543213' },
    { name: 'Eva Martinez', email: 'eva@nettworkk.com', password: 'Employee@123', role: 'employee', department: 'HR', phone: '+91-9876543214' },
  ]);
  console.log(`Created ${employees.length} employees`);

  const now = new Date();
  const daysAgo = (n) => new Date(now.getTime() - n * 24 * 60 * 60 * 1000);
  const daysFromNow = (n) => new Date(now.getTime() + n * 24 * 60 * 60 * 1000);

  // Create Tasks
  const tasksData = [
    // Alice - Marketing
    { userId: employees[0]._id, taskName: 'Create Instagram Content Calendar', description: 'Plan and create a monthly content calendar for Instagram.', priority: 'High', category: 'Social Media', status: 'In Progress', progress: 60, startDate: daysAgo(5), dueDate: daysFromNow(3) },
    { userId: employees[0]._id, taskName: 'Q3 Campaign Strategy', description: 'Develop the Q3 marketing campaign strategy and KPIs.', priority: 'High', category: 'Strategy', status: 'Not Started', progress: 0, startDate: daysAgo(2), dueDate: daysFromNow(10) },
    { userId: employees[0]._id, taskName: 'Competitor Analysis Report', description: 'Analyze top 5 competitors and compile insights.', priority: 'Medium', category: 'Research', status: 'Completed', progress: 100, startDate: daysAgo(15), dueDate: daysAgo(3), completedAt: daysAgo(4) },

    // Bob - Development
    { userId: employees[1]._id, taskName: 'API Integration for Payment Gateway', description: 'Integrate Razorpay payment gateway into the checkout flow.', priority: 'High', category: 'Backend', status: 'In Progress', progress: 45, startDate: daysAgo(8), dueDate: daysFromNow(5) },
    { userId: employees[1]._id, taskName: 'Fix Login Bug', description: 'Resolve the intermittent login failure issue on mobile devices.', priority: 'High', category: 'Bug Fix', status: 'Completed', progress: 100, startDate: daysAgo(10), dueDate: daysAgo(7), completedAt: daysAgo(8) },
    { userId: employees[1]._id, taskName: 'Code Review - User Module', description: 'Review and provide feedback on the user module PR.', priority: 'Low', category: 'Code Review', status: 'Not Started', progress: 0, startDate: daysAgo(1), dueDate: daysFromNow(2) },

    // Carol - Design
    { userId: employees[2]._id, taskName: 'Redesign Landing Page', description: 'Create new landing page design with improved UX.', priority: 'High', category: 'UI/UX', status: 'In Progress', progress: 75, startDate: daysAgo(12), dueDate: daysFromNow(2) },
    { userId: employees[2]._id, taskName: 'Brand Style Guide Update', description: 'Update the brand style guide with new color palette and typography.', priority: 'Medium', category: 'Branding', status: 'On Hold', progress: 30, startDate: daysAgo(20), dueDate: daysFromNow(15) },

    // David - Marketing
    { userId: employees[3]._id, taskName: 'Email Newsletter - June Edition', description: 'Write and design the June newsletter for 5k subscribers.', priority: 'Medium', category: 'Email Marketing', status: 'Completed', progress: 100, startDate: daysAgo(7), dueDate: daysAgo(1), completedAt: daysAgo(2) },
    { userId: employees[3]._id, taskName: 'LinkedIn Ad Campaign Setup', description: 'Set up and launch LinkedIn advertising campaign for B2B leads.', priority: 'High', category: 'Paid Ads', status: 'In Progress', progress: 20, startDate: daysAgo(3), dueDate: daysFromNow(7) },

    // Eva - HR
    { userId: employees[4]._id, taskName: 'Onboarding Documentation Update', description: 'Update onboarding docs with new policies and procedures.', priority: 'Medium', category: 'Documentation', status: 'In Progress', progress: 50, startDate: daysAgo(6), dueDate: daysFromNow(4) },
    { userId: employees[4]._id, taskName: 'Employee Satisfaction Survey', description: 'Design and distribute Q2 employee satisfaction survey.', priority: 'High', category: 'HR Operations', status: 'Not Started', progress: 0, startDate: now, dueDate: daysFromNow(14) },
  ];

  const tasks = await Task.create(tasksData);
  console.log(`Created ${tasks.length} tasks`);

  // Create Task Updates for in-progress tasks
  const updates = [];
  // Alice's Instagram task
  updates.push(
    { taskId: tasks[0]._id, userId: employees[0]._id, progress: 30, notes: 'Created initial draft of content themes and posting schedule', updateDate: daysAgo(4) },
    { taskId: tasks[0]._id, userId: employees[0]._id, progress: 60, notes: 'Added content pillars and designed post templates', updateDate: daysAgo(2) }
  );
  // Bob's payment gateway task
  updates.push(
    { taskId: tasks[3]._id, userId: employees[1]._id, progress: 20, notes: 'Set up Razorpay SDK and configured test environment', updateDate: daysAgo(6) },
    { taskId: tasks[3]._id, userId: employees[1]._id, progress: 45, notes: 'Implemented payment intent creation and webhook handling', updateDate: daysAgo(3) }
  );
  // Carol's landing page
  updates.push(
    { taskId: tasks[6]._id, userId: employees[2]._id, progress: 30, notes: 'Completed wireframes and got initial approval', updateDate: daysAgo(9) },
    { taskId: tasks[6]._id, userId: employees[2]._id, progress: 60, notes: 'Finished desktop designs, starting mobile responsive work', updateDate: daysAgo(5) },
    { taskId: tasks[6]._id, userId: employees[2]._id, progress: 75, notes: 'Mobile designs done, working on micro-interactions', updateDate: daysAgo(2) }
  );

  await TaskUpdate.create(updates);
  console.log(`Created ${updates.length} task updates`);

  // Create Leaves
  const leavesData = [
    { userId: employees[0]._id, leaveType: 'Casual Leave', startDate: daysFromNow(5), endDate: daysFromNow(6), reason: 'Family function', status: 'Pending' },
    { userId: employees[1]._id, leaveType: 'Sick Leave', startDate: daysAgo(5), endDate: daysAgo(4), reason: 'Fever and cold', status: 'Approved', approvedBy: admins[0]._id, approvedAt: daysAgo(6) },
    { userId: employees[2]._id, leaveType: 'Work From Home', startDate: daysFromNow(2), endDate: daysFromNow(3), reason: 'Home renovation work', status: 'Pending' },
    { userId: employees[3]._id, leaveType: 'Emergency Leave', startDate: daysAgo(10), endDate: daysAgo(9), reason: 'Family emergency', status: 'Approved', approvedBy: admins[1]._id, approvedAt: daysAgo(11) },
    { userId: employees[4]._id, leaveType: 'Casual Leave', startDate: daysFromNow(10), endDate: daysFromNow(12), reason: 'Vacation trip', status: 'Rejected', approvedBy: admins[0]._id, approvedAt: daysAgo(1), rejectionReason: 'Peak work period, please reschedule' },
  ];

  await Leave.create(leavesData);
  console.log(`Created ${leavesData.length} leave records`);

  console.log('\n=== SEED COMPLETE ===');
  console.log('\nSuper Admin Credentials:');
  admins.forEach((a) => console.log(`  ${a.name}: ${a.email} / Admin@123`));
  console.log('\nEmployee Credentials:');
  employees.forEach((e) => console.log(`  ${e.name}: ${e.email} / Employee@123`));

  await mongoose.disconnect();
  console.log('\nDatabase seeded successfully!');
};

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
