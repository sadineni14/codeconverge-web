require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

function parseCsvLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

async function run() {
  const csvArg = process.argv[2] || 'students.csv';
  const csvPath = path.resolve(process.cwd(), csvArg);
  if (!fs.existsSync(csvPath)) {
    console.error(`CSV not found: ${csvPath}`);
    process.exit(1);
  }

  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!uri) {
    console.error('Missing MONGO_URI / MONGODB_URI in .env');
    process.exit(1);
  }

  const raw = fs.readFileSync(csvPath, 'utf8').split(/\r?\n/).filter(Boolean);
  if (raw.length < 2) {
    console.error('CSV must contain a header row and student rows.');
    process.exit(1);
  }

  const headers = parseCsvLine(raw[0]).map((h) => h.toLowerCase());
  const idx = (name) => headers.indexOf(name);

  await mongoose.connect(uri);
  const usersCol = mongoose.connection.db.collection('users');

  const ops = [];
  for (let i = 1; i < raw.length; i += 1) {
    const cols = parseCsvLine(raw[i]);
    const email = (cols[idx('email')] || '').toLowerCase();
    if (!email) continue;

    const name = cols[idx('name')] || 'Student';
    const rollNumber = cols[idx('rollnumber')] || cols[idx('roll_number')] || '';
    const dept = (cols[idx('dept')] || 'CSBS').toUpperCase();
    const batch = cols[idx('batch')] || '';
    const leetcodeUsername = cols[idx('leetcodeusername')] || cols[idx('leetcode')] || '';
    const rawPassword = cols[idx('password')] || `${rollNumber || 'csbs'}@123`;
    const passwordHash = await bcrypt.hash(rawPassword, 10);

    ops.push({
      updateOne: {
        filter: { email },
        update: {
          $set: {
            name,
            email,
            rollNumber,
            dept: ['CSBS', 'IOT'].includes(dept) ? dept : 'CSBS',
            batch,
            leetcodeUsername,
            role: email === 'vucsbsiot@gmail.com' ? 'admin' : 'student',
            password: passwordHash,
          },
          $setOnInsert: {
            points: 0,
            streak: 0,
            createdAt: new Date(),
          },
        },
        upsert: true,
      },
    });
  }

  if (ops.length === 0) {
    console.log('No valid student rows found.');
    await mongoose.disconnect();
    return;
  }

  const res = await usersCol.bulkWrite(ops, { ordered: false });
  console.log(
    `Imported ${ops.length} students (upserted: ${res.upsertedCount}, modified: ${res.modifiedCount}).`
  );
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
