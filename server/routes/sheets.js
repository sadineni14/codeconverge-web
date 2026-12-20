const express = require('express');
const Problem = require('../models/Problem');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const problems = await Problem.find().sort({ order: 1 }).lean();
    const map = new Map();

    for (const p of problems) {
      const sheetNames =
        Array.isArray(p.sheets) && p.sheets.length > 0
          ? p.sheets
          : [p.topic || 'Core DSA'];

      for (const raw of sheetNames) {
        const key = String(raw || '').trim();
        if (!key) continue;

        if (!map.has(key)) {
          map.set(key, {
            id: key,
            title: key,
            category: p.sheets?.length ? 'Sheet' : 'Topic',
            difficulty: p.difficulty || 'Medium',
            description: `Curated CodeConverge problems for ${key}.`,
            problems: [],
          });
        }
        map.get(key).problems.push(p._id);
      }
    }

    res.json({ sheets: Array.from(map.values()) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load practice sheets.' });
  }
});

module.exports = router;
