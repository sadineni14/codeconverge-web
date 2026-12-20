function extractLeetCodeUsername(input = '') {
  const cleaned = input.trim().replace(/\/+$/, '');
  if (!cleaned) return '';
  const parts = cleaned.split('/');
  return parts[parts.length - 1];
}

function extractProblemSlug(url = '') {
  const match = url.match(/leetcode\.com\/problems\/([^/?#]+)/i);
  return match ? match[1].toLowerCase() : '';
}

async function fetchLeetCodeStats(input) {
  const username = extractLeetCodeUsername(input);
  if (!username) {
    throw new Error('Please provide a valid LeetCode username or profile URL.');
  }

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
      Referer: 'https://leetcode.com',
    },
    body: JSON.stringify({ query, variables: { username } }),
  });

  if (!response.ok) {
    throw new Error(`LeetCode API responded with status ${response.status}`);
  }

  const json = await response.json();
  const matchedUser = json?.data?.matchedUser;

  if (!matchedUser) {
    throw new Error(`LeetCode user "${username}" not found.`);
  }

  const stats = matchedUser.submitStatsGlobal.acSubmissionNum || [];
  const getCount = (diff) => stats.find((item) => item.difficulty === diff)?.count ?? 0;

  const rawSubmissions = Array.isArray(json?.data?.recentAcSubmissionList)
    ? json.data.recentAcSubmissionList
    : [];

  const bySlug = new Map();
  for (const sub of rawSubmissions) {
    const slug = (sub?.titleSlug || '').toLowerCase();
    if (!slug) continue;
    const ts = Number(sub.timestamp) || 0;
    const prev = bySlug.get(slug);
    if (!prev || ts > prev.timestamp) {
      bySlug.set(slug, { title: sub.title, titleSlug: slug, timestamp: ts });
    }
  }

  return {
    username: matchedUser.username,
    stats: {
      totalSolved: getCount('All'),
      easy: getCount('Easy'),
      medium: getCount('Medium'),
      hard: getCount('Hard'),
      lastSyncedAt: new Date(),
    },
    recentAccepted: Array.from(bySlug.values()),
  };
}

module.exports = {
  fetchLeetCodeStats,
  extractLeetCodeUsername,
  extractProblemSlug,
};
