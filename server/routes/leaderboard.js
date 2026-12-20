const express = require('express');
const mongoose = require('mongoose');

const router = express.Router();

const requireStaff = (req, res, next) => {
  const role = req.user?.role;
  const email = req.user?.email;
  if (role === 'admin' || role === 'faculty' || email === 'vucsbsiot@gmail.com') {
    return next();
  }
  return res.status(403).json({ message: 'Faculty or admin access required' });
};

function buildFilter(query) {
  const filter = {};
  if (query.dept && ['CSBS', 'IOT'].includes(String(query.dept).toUpperCase())) {
    filter.dept = String(query.dept).toUpperCase();
  }
  if (query.batch) {
    filter.batch = String(query.batch).trim();
  }
  return filter;
}

function escapeCsv(val) {
  const str = String(val ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

router.get('/leaderboard', async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 25));
    const filter = buildFilter(req.query);

    const usersCol = mongoose.connection.db.collection('users');
    const total = await usersCol.countDocuments(filter);
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const skip = (page - 1) * limit;

    const items = await usersCol
      .find(filter, {
        projection: {
          password: 0,
          passwordHash: 0,
          email: 0,
        },
      })
      .sort({ points: -1, streak: -1, name: 1 })
      .skip(skip)
      .limit(limit)
      .toArray();

    const ranked = items.map((u, idx) => ({
      rank: skip + idx + 1,
      id: u._id,
      name: u.name || 'Student',
      rollNumber: u.rollNumber || '',
      dept: u.dept || 'CSBS',
      batch: u.batch || '',
      points: Number(u.points || 0),
      streak: Number(u.streak || 0),
      leetcodeUsername: u.leetcodeUsername || '',
    }));

    res.json({ items: ranked, total, page, totalPages });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load leaderboard', error: err.message });
  }
});

router.get('/leaderboard/export.csv', requireStaff, async (req, res) => {
  try {
    const filter = buildFilter(req.query);
    const usersCol = mongoose.connection.db.collection('users');

    const rows = await usersCol
      .find(filter, {
        projection: { password: 0, passwordHash: 0 },
      })
      .sort({ points: -1, rollNumber: 1 })
      .limit(1000)
      .toArray();

    const headers = ['Rank', 'Name', 'RollNumber', 'Dept', 'Batch', 'Email', 'Points', 'Streak', 'LeetCode'];
    const lines = [
      headers.join(','),
      ...rows.map((u, i) =>
        [
          i + 1,
          u.name || '',
          u.rollNumber || '',
          u.dept || '',
          u.batch || '',
          u.email || '',
          u.points ?? 0,
          u.streak ?? 0,
          u.leetcodeUsername || '',
        ]
          .map(escapeCsv)
          .join(',')
      ),
    ];

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="codeconverge-csbs-iot-leaderboard.csv"');
    res.send(lines.join('\r\n'));
  } catch (err) {
    res.status(500).json({ message: 'Failed to export CSV', error: err.message });
  }
});

module.exports = router;
