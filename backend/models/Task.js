const mongoose = require('mongoose');

const TaskSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
    },
    taskName: {
      type: String,
      required: [true, 'Task name is required'],
      trim: true,
      maxlength: [200, 'Task name cannot exceed 200 characters'],
    },
    description: { type: String, maxlength: 1000, default: '' },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High'],
      default: 'Medium',
    },
    category: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ['Not Started', 'In Progress', 'Completed', 'On Hold'],
      default: 'Not Started',
    },
    progress: { type: Number, min: 0, max: 100, default: 0 },
    startDate: { type: Date },
    dueDate: { type: Date },
    completedAt: { type: Date },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// Virtual: days open since creation
TaskSchema.virtual('daysOpen').get(function () {
  return Math.floor((Date.now() - this.createdAt) / (1000 * 60 * 60 * 24));
});

// Auto-complete when progress hits 100
TaskSchema.pre('save', function (next) {
  if (this.progress === 100 && this.status !== 'Completed') {
    this.status = 'Completed';
    this.completedAt = new Date();
  }
  next();
});

module.exports = mongoose.model('Task', TaskSchema);
