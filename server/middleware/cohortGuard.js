const buckets = new Map();
const cache = new Map();

function rateLimit({ windowMs = 60_000, max = 90 } = {}) {
  return (req, res, next) => {
    const key = req.user?.id || req.user?.email || req.ip || 'anon';
    const now = Date.now();
    const entry = buckets.get(key) || { count: 0, resetAt: now + windowMs };
    if (now > entry.resetAt) {
      entry.count = 0;
      entry.resetAt = now + windowMs;
    }
    entry.count += 1;
    buckets.set(key, entry);

    if (entry.count > max) {
      return res.status(429).json({ message: 'Too many requests. Please slow down.' });
    }
    next();
  };
}

function cacheResponse(ttlMs = 30_000) {
  return (req, res, next) => {
    if (req.method !== 'GET') return next();
    const key = req.originalUrl;
    const hit = cache.get(key);
    if (hit && Date.now() < hit.expiresAt) {
      return res.json(hit.data);
    }
    const origJson = res.json.bind(res);
    res.json = (body) => {
      cache.set(key, { data: body, expiresAt: Date.now() + ttlMs });
      return origJson(body);
    };
    next();
  };
}

module.exports = { rateLimit, cacheResponse };
