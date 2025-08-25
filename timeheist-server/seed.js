require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const Task = require("./models/Task");
const Session = require("./models/Session");

function at(date, h, m = 0) {
  const d = new Date(date);
  d.setHours(h, m, 0, 0);
  return d;
}
function addMinutes(date, mins) {
  return new Date(date.getTime() + mins * 60000);
}

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("✅ Connected to Mongo");

  // Wipe existing
  await Promise.all([User.deleteMany({}), Task.deleteMany({}), Session.deleteMany({})]);

  // Create demo user
  const hash = await bcrypt.hash("demo123", 10);
  const user = await User.create({
    email: "demo@timeheist.com",
    password: hash,
    name: "Demo User",
  });

  // Tasks
  const tasks = await Task.insertMany([
    { userId: user._id, title: "Write system design notes", estimateMins: 60, priority: "high" },
    { userId: user._id, title: "Solve 3 DSA problems", estimateMins: 45, priority: "medium", completed: true },
    { userId: user._id, title: "Edit YouTube video", estimateMins: 90, priority: "high" },
    { userId: user._id, title: "Prepare TimeHeist slides", estimateMins: 40, priority: "medium" },
    { userId: user._id, title: "Reply to student doubts", estimateMins: 30, priority: "low" },
    { userId: user._id, title: "Review PRs", estimateMins: 35, priority: "medium", completed: true },
  ]);

  // Build sessions for TODAY (9:00 → 18:00) with realistic spacing
  const now = new Date();
  const today9  = at(now, 9, 0);
  const today11 = at(now, 11, 0);
  const today13 = at(now, 13, 30);
  const today15 = at(now, 15, 0);
  const today16 = at(now, 16, 30);
  const today17 = at(now, 17, 15);

  const todaySessions = [
    // 9:00–9:50 — system design notes (1 interruption)
    { task: 0, start: today9, end: addMinutes(today9, 50), intr: 1 },
    // 11:00–11:35 — DSA (solid focus, no interruption)
    { task: 1, start: today11, end: addMinutes(today11, 35), intr: 0 },
    // 13:30–14:10 — edit video (context switch ~1)
    { task: 2, start: today13, end: addMinutes(today13, 40), intr: 1 },
    // 15:00–15:20 — reply to doubts (short burst, 2 intr)
    { task: 4, start: today15, end: addMinutes(today15, 20), intr: 2 },
    // 16:30–17:05 — slides (medium, 0 intr)
    { task: 3, start: today16, end: addMinutes(today16, 35), intr: 0 },
    // 17:15–17:45 — PR review (light, 1 intr)
    { task: 5, start: today17, end: addMinutes(today17, 30), intr: 1 },
  ];

  // A couple sessions for YESTERDAY to make data feel continuous
  const y = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const y10 = at(y, 10, 0);
  const y14 = at(y, 14, 0);
  const yesterdaySessions = [
    { task: 0, start: y10, end: addMinutes(y10, 45), intr: 1 },
    { task: 2, start: y14, end: addMinutes(y14, 60), intr: 2 },
  ];

  // Insert sessions
  await Session.insertMany(
    [...todaySessions, ...yesterdaySessions].map(s => ({
      userId: user._id,
      taskId: tasks[s.task]._id,
      startedAt: s.start,
      endedAt: s.end,
      interruptions: s.intr,
    }))
  );

  console.log("🌱 Seed complete!\nLogin with:");
  console.log("Email:    demo@timeheist.com");
  console.log("Password: demo123");

  await mongoose.disconnect();
  console.log("🔌 Disconnected");
}

run().catch(e => {
  console.error(e);
  process.exit(1);
});
