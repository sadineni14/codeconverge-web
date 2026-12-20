const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    body: { type: String, required: true, trim: true },
    deptScope: { type: String, enum: ['ALL', 'CSBS', 'IOT'], default: 'ALL' },
    category: {
      type: String,
      enum: ['General', 'Placement', 'Exam', 'Event', 'Deadline'],
      default: 'General',
    },
    pinned: { type: Boolean, default: false },
    createdBy: { type: String, required: true },
    expiresAt: { type: Date, default: null },
  },
  { timestamps: true }
);

announcementSchema.index({ pinned: -1, createdAt: -1 });
announcementSchema.index({ deptScope: 1 });

module.exports = mongoose.model('Announcement', announcementSchema);
