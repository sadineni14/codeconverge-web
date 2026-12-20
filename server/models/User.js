const mongoose = require('mongoose');

const dailyStudySchema = new mongoose.Schema(
  {
    day: { type: String, required: true },
    seconds: { type: Number, default: 0 },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    rollNumber: { type: String, trim: true, default: '' },
    batch: { type: String, trim: true, default: 'CSBS' },
    leetcodeUsername: { type: String, trim: true, default: '' },
    role: { type: String, enum: ['student', 'admin'], default: 'student' },
    leetcodeStats: {
      totalSolved: { type: Number, default: 0 },
      easy: { type: Number, default: 0 },
      medium: { type: Number, default: 0 },
      hard: { type: Number, default: 0 },
      lastSynced: { type: Date },
    },
    streak: {
      current: { type: Number, default: 0 },
      longest: { type: Number, default: 0 },
      lastActiveDay: { type: String, default: '' },
    },
    totalStudySeconds: { type: Number, default: 0 },
    dailyStudy: { type: [dailyStudySchema], default: [] },
  },
  { timestamps: true }
);

userSchema.index({ role: 1, batch: 1 });

module.exports = mongoose.model('User', userSchema);
