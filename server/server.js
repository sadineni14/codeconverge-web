require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { rateLimit } = require('express-rate-limit');

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || '*' }));
app.use(express.json({ limit: '5mb' }));

const syncLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 15,
  message: { error: 'Too many LeetCode sync requests. Try again in a few minutes.' },
});

const departmentRoutes = require('./routes/department');
app.use('/api', departmentRoutes);

const leaderboardRoutes = require('./routes/leaderboard');
app.use('/api', leaderboardRoutes);

app.use('/api/auth', require('./routes/auth'));
app.use('/api/profile/sync-leetcode', syncLimiter);
app.use('/api/profile', require('./routes/profile'));
app.use('/api/problems', require('./routes/problems'));
app.use('/api/sheets', require('./routes/sheets'));
app.use('/api/admin', require('./routes/admin'));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 5000;
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  })
  .catch((err) => console.error('MongoDB connection error:', err));
