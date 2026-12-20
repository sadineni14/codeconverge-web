const express = require('express');
const jwt = require('jsonwebtoken');
const Problem = require('../models/Problem');
const Progress = require('../models/Progress');

const router = express.Router();

const starterProblems = [
  { title: 'Two Sum', topic: 'Arrays', difficulty: 'Easy', url: 'https://leetcode.com/problems/two-sum/', order: 1 },
  { title: 'Best Time to Buy and Sell Stock', topic: 'Arrays', difficulty: 'Easy', url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/', order: 2 },
  { title: 'Binary Search', topic: 'Binary Search', difficulty: 'Easy', url: 'https://leetcode.com/problems/binary-search/', order: 3 },
  { title: 'Search in Rotated Sorted Array', topic: 'Binary Search', difficulty: 'Medium', url: 'https://leetcode.com/problems/search-in-rotated-sorted-array/', order: 4 },
  { title: 'Sliding Window Maximum', topic: 'Sliding Window', difficulty: 'Hard', url: 'https://leetcode.com/problems/sliding-window-maximum/', order: 5 },
  { title: 'Longest Substring Without Repeating Characters', topic: 'Sliding Window', difficulty: 'Medium', url: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/', order: 6 },
  { title: 'Jump Game', topic: 'Greedy', difficulty: 'Medium', url: 'https://leetcode.com/problems/jump-game/', order: 7 },
  { title: 'Kth Largest Element in an Array', topic: 'Heaps', difficulty: 'Medium', url: 'https://leetcode.com/problems/kth-largest-element-in-an-array/', order: 8 },
  { title: 'Subsets', topic: 'Backtracking', difficulty: 'Medium', url: 'https://leetcode.com/problems/subsets/', order: 9 },
  { title: 'Combination Sum', topic: 'Backtracking', difficulty: 'Medium', url: 'https://leetcode.com/problems/combination-sum/', order: 10 },
];

function getOptionalUserId(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  try {
    const decoded = jwt.verify(header.slice(7), process.env.JWT_SECRET);
    return decoded.id;
  } catch {
    return null;
  }
}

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

function clampDeltaSeconds(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.min(Math.floor(n), 3600);
}

router.get('/', async (req, res) => {
  try {
    const count = await Problem.countDocuments();
    if (count === 0) {
      await Problem.insertMany(starterProblems);
    }

    const problems = await Problem.find().sort({ order: 1 }).lean();
    const userId = getOptionalUserId(req);

    if (!userId) {
      return res.json(
        problems.map((p) => ({
          ...p,
          status: 'unsolved',
          source: null,
          solvedAt: null,
          needsRevision: false,
          notes: '',
          timeComplexity: '',
          spaceComplexity: '',
          timeSpentSeconds: 0,
          language: 'python',
          code: '',
        }))
      );
    }

    const progressRows = await Progress.find({ user: userId }).lean();
    const byProblem = new Map(progressRows.map((row) => [String(row.problem), row]));

    const enriched = problems.map((p) => {
      const row = byProblem.get(String(p._id));
      return {
        ...p,
        status: row?.status || 'unsolved',
        source: row?.source || null,
        solvedAt: row?.solvedAt || null,
        needsRevision: Boolean(row?.needsRevision),
        notes: row?.notes || '',
        timeComplexity: row?.timeComplexity || '',
        spaceComplexity: row?.spaceComplexity || '',
        timeSpentSeconds: row?.timeSpentSeconds ?? 0,
        language: row?.language || 'python',
        code: row?.code || '',
      };
    });

    res.json(enriched);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:id/toggle', requireAuth, async (req, res) => {
  try {
    const problem = await Problem.findById(req.params.id).lean();
    if (!problem) return res.status(404).json({ error: 'Problem not found.' });

    const deltaSeconds = clampDeltaSeconds(req.body?.deltaSeconds);
    const existing = await Progress.findOne({ user: req.userId, problem: problem._id });
    const nextStatus = existing?.status === 'solved' ? 'unsolved' : 'solved';

    const update = {
      $set: {
        status: nextStatus,
        source: 'manual',
        solvedAt: nextStatus === 'solved' ? existing?.solvedAt || new Date() : null,
      },
    };
    if (deltaSeconds > 0) {
      update.$inc = { timeSpentSeconds: deltaSeconds };
    }

    const updated = await Progress.findOneAndUpdate(
      { user: req.userId, problem: problem._id },
      update,
      { upsert: true, returnDocument: 'after' }
    );

    res.json({
      problemId: problem._id,
      status: updated.status,
      source: updated.source,
      solvedAt: updated.solvedAt,
      needsRevision: Boolean(updated.needsRevision),
      notes: updated.notes || '',
      timeComplexity: updated.timeComplexity || '',
      spaceComplexity: updated.spaceComplexity || '',
      timeSpentSeconds: updated.timeSpentSeconds ?? 0,
      language: updated.language || 'python',
      code: updated.code || '',
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/:id/revision', requireAuth, async (req, res) => {
  try {
    const problem = await Problem.findById(req.params.id).lean();
    if (!problem) return res.status(404).json({ error: 'Problem not found.' });

    const existing = await Progress.findOne({ user: req.userId, problem: problem._id });
    const nextRev = typeof req.body?.needsRevision === 'boolean'
      ? req.body.needsRevision
      : !existing?.needsRevision;

    const updated = await Progress.findOneAndUpdate(
      { user: req.userId, problem: problem._id },
      { $set: { needsRevision: nextRev } },
      { upsert: true, returnDocument: 'after' }
    );

    res.json({ problemId: problem._id, needsRevision: Boolean(updated.needsRevision) });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/:id/snapshot', requireAuth, async (req, res) => {
  try {
    const problem = await Problem.findById(req.params.id).lean();
    if (!problem) return res.status(404).json({ error: 'Problem not found.' });

    const deltaSeconds = clampDeltaSeconds(req.body?.deltaSeconds);
    const language = typeof req.body?.language === 'string' && req.body.language.trim()
      ? req.body.language.trim().slice(0, 24)
      : 'python';
    const code = typeof req.body?.code === 'string' ? req.body.code.slice(0, 50000) : '';
    const notes = typeof req.body?.notes === 'string' ? req.body.notes.slice(0, 2000) : '';
    const timeComplexity = typeof req.body?.timeComplexity === 'string' ? req.body.timeComplexity.slice(0, 40) : '';
    const spaceComplexity = typeof req.body?.spaceComplexity === 'string' ? req.body.spaceComplexity.slice(0, 40) : '';

    const existing = await Progress.findOne({ user: req.userId, problem: problem._id });
    const nextStatus = req.body?.markSolved
      ? 'solved'
      : existing?.status === 'solved'
        ? 'solved'
        : 'attempted';

    const update = {
      $set: {
        code,
        language,
        notes,
        timeComplexity,
        spaceComplexity,
        status: nextStatus,
        source: existing?.source === 'leetcode-sync' ? 'leetcode-sync' : 'manual',
        solvedAt: nextStatus === 'solved' ? existing?.solvedAt || new Date() : null,
      },
    };
    if (deltaSeconds > 0) {
      update.$inc = { timeSpentSeconds: deltaSeconds };
    }

    const updated = await Progress.findOneAndUpdate(
      { user: req.userId, problem: problem._id },
      update,
      { upsert: true, returnDocument: 'after' }
    );

    res.json({
      problemId: problem._id,
      status: updated.status,
      source: updated.source,
      solvedAt: updated.solvedAt,
      needsRevision: Boolean(updated.needsRevision),
      notes: updated.notes || '',
      timeComplexity: updated.timeComplexity || '',
      spaceComplexity: updated.spaceComplexity || '',
      timeSpentSeconds: updated.timeSpentSeconds ?? 0,
      language: updated.language,
      code: updated.code,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
