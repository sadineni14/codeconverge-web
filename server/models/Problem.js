const mongoose = require('mongoose');

const problemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    topic: { type: String, required: true },
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Easy' },
    url: { type: String, required: true },
    order: { type: Number, default: 0 },
    sheets: { type: [String], default: ['Placement Core'] },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Problem || mongoose.model('Problem', problemSchema);
