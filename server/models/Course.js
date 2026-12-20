const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    type: { type: String, enum: ['Syllabus', 'Lab', 'Notes', 'Timetable', 'Link'], default: 'Link' },
  },
  { _id: false }
);

const courseSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, trim: true, uppercase: true },
    title: { type: String, required: true, trim: true },
    semester: { type: Number, required: true, min: 1, max: 8 },
    track: { type: String, enum: ['CSBS', 'IOT', 'BOTH'], default: 'BOTH' },
    facultyName: { type: String, default: '' },
    facultyEmail: { type: String, default: '' },
    resources: { type: [resourceSchema], default: [] },
  },
  { timestamps: true }
);

courseSchema.index({ track: 1, semester: 1 });
courseSchema.index({ code: 1 }, { unique: true });

module.exports = mongoose.model('Course', courseSchema);
