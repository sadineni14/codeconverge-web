const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    problem: { type: mongoose.Schema.Types.ObjectId, ref: 'Problem', required: true },
    status: { type: String, enum: ['unsolved', 'attempted', 'solved'], default: 'unsolved' },
    source: { type: String, enum: ['manual', 'leetcode-sync'], default: 'manual' },
    needsRevision: { type: Boolean, default: false },
    notes: { type: String, default: '' },
    timeComplexity: { type: String, default: '' },
    spaceComplexity: { type: String, default: '' },
    timeSpentSeconds: { type: Number, default: 0 },
    language: { type: String, default: 'python' },
    code: { type: String, default: '' },
    solvedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

progressSchema.index({ user: 1, problem: 1 }, { unique: true });

module.exports = mongoose.models.Progress || mongoose.model('Progress', progressSchema);
