const mongoose = require('mongoose');

const LeaveSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    leaveType: {
      type: String,
      enum: ['Sick Leave', 'Casual Leave', 'Emergency Leave', 'Work From Home'],
      required: true,
    },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    reason: {
      type: String,
      required: [true, 'Reason is required'],
      maxlength: 500,
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending',
    },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    approvedAt: { type: Date },
    rejectionReason: { type: String },
    numberOfDays: { type: Number },
  },
  { timestamps: true }
);

// Calculate number of days before save
LeaveSchema.pre('save', function (next) {
  if (this.startDate && this.endDate) {
    this.numberOfDays =
      Math.ceil(
        (new Date(this.endDate) - new Date(this.startDate)) /
          (1000 * 60 * 60 * 24)
      ) + 1;
  }
  next();
});

module.exports = mongoose.model('Leave', LeaveSchema);
