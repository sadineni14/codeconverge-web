const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

function signToken(user) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured.');
  }
  return jwt.sign(
    { id: user._id, role: user.role },
    secret,
    { expiresIn: '7d' }
  );
}

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, rollNumber, batch, leetcodeUsername } = req.body || {};
    if (!name || typeof password !== 'string' || !password.trim() || !email) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const exists = await User.findOne({ email: normalizedEmail }).lean();
    if (exists) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      passwordHash,
      rollNumber: rollNumber ? String(rollNumber).trim() : '',
      batch: batch ? String(batch).trim() : 'CSBS',
      leetcodeUsername: leetcodeUsername ? String(leetcodeUsername).trim() : '',
      role: 'student',
    });

    const token = signToken(user);
    const safeUser = await User.findById(user._id).select('-passwordHash').lean();
    res.status(201).json({ token, user: safeUser });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password, loginAs } = req.body || {};
    if (!email || typeof password !== 'string' || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
    if (!user || typeof user.passwordHash !== 'string' || !user.passwordHash) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    if (loginAs === 'admin' && user.role !== 'admin') {
      return res.status(403).json({ error: 'This account does not have faculty/admin access.' });
    }

    const token = signToken(user);
    const safeUser = await User.findById(user._id).select('-passwordHash').lean();
    res.json({ token, user: safeUser });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
