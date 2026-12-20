require('dotenv').config();
const mongoose = require('mongoose');
const Announcement = require('../models/Announcement');
const Course = require('../models/Course');

const sampleNotices = [
  {
    title: 'CodeConverge Weekly DSA Contest #1',
    body: 'First department-wide contest for CSBS & IOT batches. Bring your LeetCode handle updated on the Dashboard before Saturday 6:00 PM.',
    deptScope: 'ALL',
    category: 'Event',
    pinned: true,
    createdBy: 'vucsbsiot@gmail.com',
  },
  {
    title: 'CSBS Placement Drive Prep — Mock Interviews',
    body: 'Shortlisted 3rd-year CSBS students should book a mock technical slot by Friday 5:00 PM.',
    deptScope: 'CSBS',
    category: 'Placement',
    pinned: false,
    createdBy: 'vucsbsiot@gmail.com',
  },
  {
    title: 'IOT Embedded Systems Lab Record Submission',
    body: 'Submit signed lab records for Experiments 1–6 in the IOT Lab during your scheduled batch hour.',
    deptScope: 'IOT',
    category: 'Deadline',
    pinned: false,
    createdBy: 'vucsbsiot@gmail.com',
  },
];

const sampleCourses = [
  {
    code: 'CS301',
    title: 'Data Structures & Algorithms',
    semester: 5,
    track: 'BOTH',
    facultyName: 'Dept. of CSBS&IOT',
    facultyEmail: 'vucsbsiot@gmail.com',
    resources: [
      { label: 'Course Syllabus', url: 'https://example.com/cs301-syllabus', type: 'Syllabus' },
      { label: 'Lab Manual', url: 'https://example.com/cs301-lab', type: 'Lab' },
    ],
  },
  {
    code: 'CB302',
    title: 'Business Analytics & Strategy',
    semester: 5,
    track: 'CSBS',
    facultyName: 'Dept. of CSBS&IOT',
    facultyEmail: 'vucsbsiot@gmail.com',
    resources: [
      { label: 'Unit Notes', url: 'https://example.com/cb302-notes', type: 'Notes' },
    ],
  },
  {
    code: 'IO304',
    title: 'IoT Protocols & Sensor Networks',
    semester: 5,
    track: 'IOT',
    facultyName: 'Dept. of CSBS&IOT',
    facultyEmail: 'vucsbsiot@gmail.com',
    resources: [
      { label: 'Lab Timetable', url: 'https://example.com/io304-timetable', type: 'Timetable' },
    ],
  },
];

async function run() {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!uri) {
    console.error('Missing MONGO_URI / MONGODB_URI in .env');
    process.exit(1);
  }
  await mongoose.connect(uri);

  for (const n of sampleNotices) {
    await Announcement.updateOne(
      { title: n.title },
      { $setOnInsert: n },
      { upsert: true }
    );
  }

  for (const c of sampleCourses) {
    await Course.updateOne(
      { code: c.code },
      { $set: c },
      { upsert: true }
    );
  }

  console.log('Seeded sample notices and courses for CSBS&IOT.');
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
