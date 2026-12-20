const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Problem = require('../models/Problem');
const Progress = require('../models/Progress');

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

function extractLeetcodeUsername(input = '') {
  const raw = String(input || '').trim();
  if (!raw) return '';
  const match = raw.match(/leetcode\.com\/(?:u\/)?([A-Za-z0-9_-]+)/i);
  return (match ? match[1] : raw).replace(/^@/, '').trim();
}

function getIstDayKey(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

function getPreviousIstDayKey(dayKey) {
  const [y, m, d] = String(dayKey).split('-').map(Number);
  const utc = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  utc.setUTCDate(utc.getUTCDate() - 1);
  return utc.toISOString().slice(0, 10);
}

function applyStudyActivity(user, secondsToAdd = 0, todayKey = getIstDayKey()) {
  const safeSeconds = Math.max(0, Math.min(Math.floor(Number(secondsToAdd) || 0), 86400));
  const daily = Array.isArray(user.dailyStudy) ? [...user.dailyStudy] : [];

  if (safeSeconds > 0) {
    const idx = daily.findIndex((d) => d.day === todayKey);
    if (idx >= 0) {
      daily[idx] = { day: todayKey, seconds: (Number(daily[idx].seconds) || 0) + safeSeconds };
    } else {
      daily.push({ day: todayKey, seconds: safeSeconds });
    }
    daily.sort((a, b) => a.day.localeCompare(b.day));
    user.dailyStudy = daily.slice(-60);
    user.totalStudySeconds = (Number(user.totalStudySeconds) || 0) + safeSeconds;
  }

  const streak = user.streak || { current: 0, longest: 0, lastActiveDay: '' };
  if (streak.lastActiveDay !== todayKey) {
    const yesterdayKey = getPreviousIstDayKey(todayKey);
    const nextCurrent = streak.lastActiveDay === yesterdayKey ? (Number(streak.current) || 0) + 1 : 1;
    const nextLongest = Math.max(Number(streak.longest) || 0, nextCurrent);
    user.streak = {
      current: nextCurrent,
      longest: nextLongest,
      lastActiveDay: todayKey,
    };
  }
}

function computeWeightedScore(stats = {}, roadmapSolved = 0) {
  const easy = Number(stats.easy) || 0;
  const medium = Number(stats.medium) || 0;
  const hard = Number(stats.hard) || 0;
  return easy * 1 + medium * 3 + hard * 5 + roadmapSolved * 2;
}

function escapeCsvCell(value) {
  const raw = value == null ? '' : String(value);
  const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

async function buildRankedLeaderboard() {
  const [students, solvedAgg] = await Promise.all([
    User.find({ role: { $ne: 'admin' } })
      .select('name rollNumber batch leetcodeUsername leetcodeStats')
      .lean(),
    Progress.aggregate([
      { $match: { status: 'solved' } },
      { $group: { _id: '$user', count: { $sum: 1 } } },
    ]),
  ]);

  const solvedMap = new Map(solvedAgg.map((row) => [String(row._id), row.count]));

  return students
    .map((s) => {
      const roadmapSolved = solvedMap.get(String(s._id)) || 0;
      return {
        ...s,
        roadmapSolved,
        weightedScore: computeWeightedScore(s.leetcodeStats, roadmapSolved),
      };
    })
    .sort((a, b) => {
      if (b.weightedScore !== a.weightedScore) return b.weightedScore - a.weightedScore;
      if (b.roadmapSolved !== a.roadmapSolved) return b.roadmapSolved - a.roadmapSolved;
      return (b.leetcodeStats?.totalSolved || 0) - (a.leetcodeStats?.totalSolved || 0);
    })
    .map((s, idx) => ({
      ...s,
      rank: idx + 1,
    }));
}

async function fetchLeetcodeStats(username) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const query = `
      query getUserProfile($username: String!) {
        matchedUser(username: $username) {
          username
          submitStatsGlobal {
            acSubmissionNum {
              difficulty
              count
            }
          }
        }
        recentAcSubmissionList(username: $username, limit: 30) {
          title
          titleSlug
          timestamp
        }
      }
    `;

    const response = await fetch('https://leetcode.com/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Referer: 'https://leetcode.com/',
        'User-Agent': 'Mozilla/5.0',
      },
      body: JSON.stringify({ query, variables: { username } }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`LeetCode API returned ${response.status}`);
    }

    const payload = await response.json();
    const matched = payload?.data?.matchedUser;
    if (!matched) {
      throw new Error('LeetCode user not found.');
    }

    const counts = { All: 0, Easy: 0, Medium: 0, Hard: 0 };
    for (const item of matched.submitStatsGlobal?.acSubmissionNum || []) {
      if (item?.difficulty in counts) {
        counts[item.difficulty] = Number(item.count) || 0;
      }
    }

    const recentAc = Array.isArray(payload?.data?.recentAcSubmissionList)
      ? payload.data.recentAcSubmissionList
      : [];

    return {
      stats: {
        totalSolved: counts.All,
        easy: counts.Easy,
        medium: counts.Medium,
        hard: counts.Hard,
        lastSynced: new Date(),
      },
      recentAc,
    };
  } finally {
    clearTimeout(timeout);
  }
}

router.get('/me', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-passwordHash').lean();
    if (!user) return res.status(404).json({ error: 'User not found.' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/study-time', requireAuth, async (req, res) => {
  try {
    const seconds = Number(req.body?.seconds);
    if (!Number.isFinite(seconds) || seconds <= 0) {
      return res.status(400).json({ error: 'Provide positive seconds to log.' });
    }

    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: 'User not found.' });

    const addedSeconds = Math.min(Math.floor(seconds), 86400);
    applyStudyActivity(user, addedSeconds, getIstDayKey());
    await user.save();

    const safeUser = await User.findById(user._id).select('-passwordHash').lean();
    res.json({ addedSeconds, user: safeUser });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/sync-leetcode', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: 'User not found.' });

    const username = extractLeetcodeUsername(req.body?.leetcodeInput || user.leetcodeUsername);
    if (!username) {
      return res.status(400).json({ error: 'Enter a valid LeetCode username or profile URL.' });
    }

    const { stats, recentAc } = await fetchLeetcodeStats(username);
    user.leetcodeUsername = username;
    user.leetcodeStats = stats;

    const problems = await Problem.find().lean();
    const slugToProblem = new Map();
    for (const p of problems) {
      const m = String(p.url || '').match(/leetcode\.com\/problems\/([^/?#]+)/i);
      if (m) slugToProblem.set(m[1].toLowerCase(), p);
    }

    let matchedProblems = 0;
    let autoMarkedCount = 0;
    const seenSlugs = new Set();

    for (const sub of recentAc) {
      const slug = String(sub?.titleSlug || '').toLowerCase();
      if (!slug || seenSlugs.has(slug)) continue;
      seenSlugs.add(slug);

      const problem = slugToProblem.get(slug);
      if (!problem) continue;
      matchedProblems += 1;

      const existing = await Progress.findOne({ user: user._id, problem: problem._id }).lean();
      if (existing?.status !== 'solved') {
        await Progress.findOneAndUpdate(
          { user: user._id, problem: problem._id },
          {
            $set: {
              status: 'solved',
              source: 'leetcode-sync',
              solvedAt: sub?.timestamp ? new Date(Number(sub.timestamp) * 1000) : new Date(),
            },
          },
          { upsert: true }
        );
        autoMarkedCount += 1;
      }
    }

    applyStudyActivity(user, autoMarkedCount > 0 ? autoMarkedCount * 120 : 0, getIstDayKey());
    await user.save();

    const safeUser = await User.findById(user._id).select('-passwordHash').lean();
    res.json({
      user: safeUser,
      syncSummary: {
        recentFetched: recentAc.length,
        matchedProblems,
        autoMarkedCount,
      },
    });
  } catch (err) {
    res.status(400).json({ error: err.message || 'Failed to sync LeetCode profile.' });
  }
});

router.get('/leaderboard', async (req, res) => {
  try {
    const ranked = await buildRankedLeaderboard();
    res.json(ranked);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/leaderboard.csv', async (req, res) => {
  try {
    const ranked = await buildRankedLeaderboard();
    const header = [
      'Place',
      'Name',
      'RollNumber',
      'Batch',
      'LeetCode',
      'Easy',
      'Medium',
      'Hard',
      'LeetCodeTotal',
      'RoadmapSolved',
      'WeightedScore',
    ]
      .map(escapeCsvCell)
      .join(',');

    const lines = ranked.map((r) =>
      [
        r.rank,
        r.name,
        r.rollNumber,
        r.batch || 'CSBS',
        r.leetcodeUsername,
        r.leetcodeStats?.easy ?? 0,
        r.leetcodeStats?.medium ?? 0,
        r.leetcodeStats?.hard ?? 0,
        r.leetcodeStats?.totalSolved ?? 0,
        r.roadmapSolved ?? 0,
        r.weightedScore ?? 0,
      ]
        .map(escapeCsvCell)
        .join(',')
    );

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="csbs-coding-club-leaderboard.csv"');
    res.send(`\uFEFF${[header, ...lines].join('\r\n')}`);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
