const Task = require('../models/Task');
const Notification = require('../models/Notification');

const checkTaskReminders = async () => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfterTomorrow = new Date(today);
    dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 2);

    // Tasks due tomorrow
    const tasksDueTomorrow = await Task.find({
      dueDate: { $gte: tomorrow, $lt: dayAfterTomorrow },
      status: { $nin: ['Completed'] },
    });

    for (const task of tasksDueTomorrow) {
      const exists = await Notification.findOne({
        userId: task.userId,
        relatedId: task._id,
        type: 'task_due',
        createdAt: { $gte: today },
      });
      if (!exists) {
        await Notification.create({
          userId: task.userId,
          title: 'Task Due Tomorrow',
          message: `Your task "${task.taskName}" is due tomorrow!`,
          type: 'task_due',
          relatedId: task._id,
        });
      }
    }

    // Overdue tasks (dueDate < today, not completed)
    const overdueTasks = await Task.find({
      dueDate: { $lt: today },
      status: { $nin: ['Completed'] },
    });

    for (const task of overdueTasks) {
      const exists = await Notification.findOne({
        userId: task.userId,
        relatedId: task._id,
        type: 'task_overdue',
        createdAt: { $gte: today },
      });
      if (!exists) {
        await Notification.create({
          userId: task.userId,
          title: 'Task Overdue',
          message: `Your task "${task.taskName}" is overdue and needs attention!`,
          type: 'task_overdue',
          relatedId: task._id,
        });
      }
    }

    console.log(
      `Reminders: ${tasksDueTomorrow.length} due tomorrow, ${overdueTasks.length} overdue`
    );
  } catch (error) {
    console.error('Error checking task reminders:', error.message);
  }
};

module.exports = { checkTaskReminders };
