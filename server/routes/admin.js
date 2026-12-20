const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');
const Announcement = require('../models/Announcement');
const Course = require('../models/Course');

const router = express.Router();

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token.' });
  }
}

async function requireAdmin(req, res, next) {
  try {
    const user = await User.findById(req.userId).select('email role').lean();
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    const email = (user.email || '').toLowerCase();
    if (user.role === 'admin' || email === 'vucsbsiot@gmail.com') {
      req.adminUser = user;
      return next();
    }
    return res.status(403).json({ error: 'Admin access required.' });
  } catch (err) {
    console.error('Admin guard error:', err);
    res.status(500).json({ error: 'Authorization check failed.' });
  }
}

router.use(requireAuth, requireAdmin);

router.get('/overview', async (req, res) => {
  try {
    const [totalStudents, csbsCount, iotCount, leetcodeLinked, totalNotices, totalCourses] =
      await Promise.all([
        User.countDocuments({ role: 'student' }),
        User.countDocuments({ role: 'student', dept: 'CSBS' }),
        User.countDocuments({ role: 'student', dept: 'IOT' }),
        User.countDocuments({
          role: 'student',
          leetcodeUsername: { $exists: true, $ne: '' },
        }),
        Announcement.countDocuments({}),
        Course.countDocuments({}),
      ]);
    res.json({ totalStudents, csbsCount, iotCount, leetcodeLinked, totalNotices, totalCourses });
  } catch (err) {
    console.error('Admin overview error:', err);
    res.status(500).json({ error: 'Failed to load overview.' });
  }
});

router.get('/students', async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 25));
    const dept = (req.query.dept || '').toUpperCase();
    const batch = (req.query.batch || '').trim();
    const q = (req.query.q || '').trim();

    const filter = {};
    if (['CSBS', 'IOT'].includes(dept)) filter.dept = dept;
    if (batch) filter.batch = batch;
    if (req.query.role && ['student', 'faculty', 'admin'].includes(req.query.role)) {
      filter.role = req.query.role;
    }
    if (q) {
      const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: rx }, { email: rx }, { rollNumber: rx }, { leetcodeUsername: rx }];
    }

    const [items, total] = await Promise.all([
      User.find(filter)
        .select('-passwordHash')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      User.countDocuments(filter),
    ]);
    res.json({ items, total, page, limit, totalPages: Math.ceil(total / limit) || 1 });
  } catch (err) {
    console.error('Admin list students error:', err);
    res.status(500).json({ error: 'Failed to fetch students.' });
  }
});

router.post('/students', async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      rollNumber = '',
      dept = 'CSBS',
      batch = '',
      leetcodeUsername = '',
      role = 'student',
    } = req.body || {};
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (await User.findOne({ email: normalizedEmail })) {
      return res.status(409).json({ error: 'A user with this email already exists.' });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const created = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      rollNumber: rollNumber.trim(),
      dept: ['CSBS', 'IOT'].includes(String(dept).toUpperCase()) ? String(dept).toUpperCase() : 'CSBS',
      batch: batch.trim(),
      leetcodeUsername: leetcodeUsername.trim(),
      role: ['student', 'faculty', 'admin'].includes(role) ? role : 'student',
    });
    const safe = await User.findById(created._id).select('-passwordHash').lean();
    res.status(201).json(safe);
  } catch (err) {
    console.error('Admin create student error:', err);
    res.status(500).json({ error: 'Failed to create user.' });
  }
});

router.patch('/students/:id', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid user ID.' });
    }
    const allowed = ['name', 'rollNumber', 'dept', 'batch', 'leetcodeUsername', 'role', 'points', 'streak'];
    const update = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) update[key] = req.body[key];
    }
    if (update.dept) {
      const upper = String(update.dept).toUpperCase();
      if (['CSBS', 'IOT'].includes(upper)) update.dept = upper;
      else delete update.dept;
    }
    const updated = await User.findByIdAndUpdate(
      req.params.id,
      { $set: update },
      { new: true, runValidators: true }
    )
      .select('-passwordHash')
      .lean();
    if (!updated) return res.status(404).json({ error: 'User not found.' });
    res.json(updated);
  } catch (err) {
    console.error('Admin update student error:', err);
    res.status(500).json({ error: 'Failed to update user.' });
  }
});

router.post('/students/:id/reset-password', async (req, res) => {
  try {
    const { newPassword } = req.body || {};
    if (!newPassword || typeof newPassword !== 'string' || newPassword.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }
    const passwordHash = await bcrypt.hash(newPassword, 10);
    const updated = await User.findByIdAndUpdate(req.params.id, { $set: { passwordHash } }, { new: true })
      .select('-passwordHash')
      .lean();
    if (!updated) return res.status(404).json({ error: 'User not found.' });
    res.json({ ok: true, user: updated });
  } catch (err) {
    console.error('Admin reset password error:', err);
    res.status(500).json({ error: 'Failed to reset password.' });
  }
});

router.delete('/students/:id', async (req, res) => {
  try {
    if (String(req.userId) === req.params.id) {
      return res.status(400).json({ error: 'You cannot delete your own admin account.' });
    }
    const deleted = await User.findByIdAndDelete(req.params.id).lean();
    if (!deleted) return res.status(404).json({ error: 'User not found.' });
    res.json({ ok: true, id: req.params.id });
  } catch (err) {
    console.error('Admin delete student error:', err);
    res.status(500).json({ error: 'Failed to delete user.' });
  }
});

module.exports = router;
