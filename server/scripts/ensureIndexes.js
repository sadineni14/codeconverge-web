require('dotenv').config();
const mongoose = require('mongoose');

async function run() {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!uri) {
    console.error('Missing MONGO_URI / MONGODB_URI in .env');
    process.exit(1);
  }
  await mongoose.connect(uri);
  const db = mongoose.connection.db;

  await db.collection('users').createIndexes([
    { key: { email: 1 }, unique: true, sparse: true },
    { key: { rollNumber: 1 }, sparse: true },
    { key: { dept: 1, batch: 1, points: -1 } },
    { key: { leetcodeUsername: 1 }, sparse: true },
  ]);

  await db.collection('announcements').createIndexes([
    { key: { pinned: -1, createdAt: -1 } },
    { key: { deptScope: 1, createdAt: -1 } },
  ]);

  await db.collection('courses').createIndexes([
    { key: { code: 1 }, unique: true },
    { key: { track: 1, semester: 1 } },
  ]);

  console.log('Indexes ensured for CodeConverge CSBS&IOT collections.');
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
