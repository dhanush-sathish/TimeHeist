const router = require("express").Router();
const auth = require("../middleware/auth");
const Task = require("../models/Task");
const Session = require("../models/Session");
const { summarize, hourlyBucketsToday, wasteBreakdown } = require("../utils/metrics");

router.use(auth);

router.get("/today", async (req,res)=>{
  const [tasks, sessions] = await Promise.all([
    Task.find({ userId:req.user.id }),
    Session.find({ userId:req.user.id })
  ]);

  const base = summarize(sessions, tasks);
  const hourly = hourlyBucketsToday(sessions);
  const waste = wasteBreakdown(base);

  res.json({ ...base, hourly, waste });
});

module.exports = router;
