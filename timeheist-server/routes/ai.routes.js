const router = require("express").Router();
const auth = require("../middleware/auth");
const Task = require("../models/Task");
const Session = require("../models/Session");
const { summarize } = require("../utils/metrics");
const { geminiInsights } = require("../utils/gemini");


function localHeuristicInsights(base, tasks, sessions){
  const causes = [];
  if ((base.contextSwitches || 0) >= 3)
    causes.push({ cause:"Frequent context switching", evidence:`${base.contextSwitches} switches`, estimated_minutes_lost: base.contextSwitches*2 });
  if ((base.idleMinutes || 0) >= 10)
    causes.push({ cause:"Idle patches between sessions", evidence:`${base.idleMinutes} idle minutes`, estimated_minutes_lost: base.idleMinutes });
  const longTasks = tasks.filter(t=> (t.estimateMins||0) >= 60 && !t.completed);
  if (longTasks.length)
    causes.push({ cause:"Overscoped tasks", evidence:`${longTasks.length} tasks ≥60m`, estimated_minutes_lost: longTasks.length*10 });

  if (causes.length === 0)
    causes.push({ cause:"Light day", evidence:"Low switching & idle", estimated_minutes_lost: 5 });

  return {
    waste_summary: "Based on today’s sessions, time leaked mostly via switching and idle gaps. Tighten session blocks and finish one task before opening another.",
    top_3_causes: causes.slice(0,3),
    action_plan: [
      "Use 35–50m focus blocks with a 5m cooldown; no phone during block.",
      "Batch small tasks (email/DMs) into 2 fixed windows.",
      "Split any task >60m into 3 micro‑milestones you can finish today."
    ],
    scorecard: {
      focus_minutes: base.focusMinutes || 0,
      idle_minutes: base.idleMinutes || 0,
      deep_work_ratio: base.deepWorkRatio || 0,
      context_switches: base.contextSwitches || 0
    }
  };
}

router.use(auth);

router.get("/insights", async (req,res)=>{
  const [tasks, sessions] = await Promise.all([
    Task.find({ userId:req.user.id }),
    Session.find({ userId:req.user.id }).sort("-startedAt").limit(200),
  ]);
  const base = summarize(sessions, tasks);

  // DEV flag to force local insights (useful for video)
  if (process.env.DEV_FAKE_AI === "1") {
    const insights = localHeuristicInsights(base, tasks, sessions);
    return res.json({ insights, base, note:"FAKE_AI" });
  }

  try{
    const insights = await geminiInsights({ base, tasks, sessions });
    if (insights?.error) {
      const fallback = localHeuristicInsights(base, tasks, sessions);
      return res.status(200).json({ insights: fallback, base, note: insights.error });
    }
    return res.json({ insights, base });
  }catch{
    const fallback = localHeuristicInsights(base, tasks, sessions);
    return res.status(200).json({ insights: fallback, base, note: "AI_FAILED" });
  }
});

module.exports = router;
