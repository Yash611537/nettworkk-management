const mongoose = require('mongoose');

const TaskUpdateSchema = new mongoose.Schema(
  {
    taskId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Task',
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    progress: { type: Number, min: 0, max: 100, required: true },
    notes: { type: String, maxlength: 500, default: '' },
    updateDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('TaskUpdate', TaskUpdateSchema);
