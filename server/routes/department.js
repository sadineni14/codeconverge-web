const express = require('express');
const Announcement = require('../models/Announcement');
const Course = require('../models/Course');

const router = express.Router();

const requireStaff = (req, res, next) => {
  const role = req.user?.role;
  const email = req.user?.email;
  if (role === 'admin' || role === 'faculty' || email === 'vucsbsiot@gmail.com') {
    return next();
  }
  return res.status(403).json({ message: 'Faculty or admin access required' });
};

// --- Announcements ---
router.get('/announcements', async (req, res) => {
  try {
    const { dept } = req.query;
    const filter = {};
    if (dept && ['CSBS', 'IOT'].includes(dept.toUpperCase())) {
      filter.deptScope = { $in: ['ALL', dept.toUpperCase()] };
    }
    const items = await Announcement.find(filter)
      .sort({ pinned: -1, createdAt: -1 })
      .limit(50)
      .lean();
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load announcements', error: err.message });
  }
});

router.post('/announcements', requireStaff, async (req, res) => {
  try {
    const { title, body, deptScope, category, pinned, expiresAt } = req.body;
    if (!title || !body) {
      return res.status(400).json({ message: 'Title and body are required' });
    }
    const doc = await Announcement.create({
      title,
      body,
      deptScope: deptScope || 'ALL',
      category: category || 'General',
      pinned: Boolean(pinned),
      createdBy: req.user?.email || 'vucsbsiot@gmail.com',
      expiresAt: expiresAt || null,
    });
    res.status(201).json(doc);
  } catch (err) {
    res.status(500).json({ message: 'Failed to create announcement', error: err.message });
  }
});

router.patch('/announcements/:id/pin', requireStaff, async (req, res) => {
  try {
    const item = await Announcement.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Announcement not found' });
    item.pinned = !item.pinned;
    await item.save();
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: 'Failed to toggle pin', error: err.message });
  }
});

router.delete('/announcements/:id', requireStaff, async (req, res) => {
  try {
    const deleted = await Announcement.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Announcement not found' });
    res.json({ message: 'Deleted', id: req.params.id });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete announcement', error: err.message });
  }
});

// --- Courses ---
router.get('/courses', async (req, res) => {
  try {
    const { track, semester } = req.query;
    const filter = {};
    if (track && ['CSBS', 'IOT'].includes(track.toUpperCase())) {
      filter.track = { $in: ['BOTH', track.toUpperCase()] };
    }
    if (semester) {
      filter.semester = Number(semester);
    }
    const items = await Course.find(filter).sort({ semester: 1, code: 1 }).lean();
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load courses', error: err.message });
  }
});

router.post('/courses', requireStaff, async (req, res) => {
  try {
    const { code, title, semester, track, facultyName, facultyEmail, resources } = req.body;
    if (!code || !title || !semester) {
      return res.status(400).json({ message: 'Code, title, and semester are required' });
    }
    const doc = await Course.findOneAndUpdate(
      { code: code.toUpperCase() },
      {
        code: code.toUpperCase(),
        title,
        semester: Number(semester),
        track: track || 'BOTH',
        facultyName: facultyName || '',
        facultyEmail: facultyEmail || '',
        resources: Array.isArray(resources) ? resources : [],
      },
      { new: true, upsert: true, runValidators: true }
    );
    res.status(201).json(doc);
  } catch (err) {
    res.status(500).json({ message: 'Failed to save course', error: err.message });
  }
});

router.delete('/courses/:id', requireStaff, async (req, res) => {
  try {
    const deleted = await Course.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Course not found' });
    res.json({ message: 'Deleted', id: req.params.id });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete course', error: err.message });
  }
});

module.exports = router;
