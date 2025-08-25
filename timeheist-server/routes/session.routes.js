const router = require("express").Router();
const auth = require("../middleware/auth");
const Session = require("../models/Session");

router.use(auth);

router.get("/", async (req,res)=>{
  const s = await Session.find({ userId:req.user.id }).sort("-startedAt");
  res.json(s);
});

router.post("/start", async (req,res)=>{
  const { taskId } = req.body;
  const session = await Session.create({ userId:req.user.id, taskId: taskId || null, startedAt:new Date() });
  res.json(session);
});

router.post("/stop/:id", async (req,res)=>{
  const { interruptions = 0 } = req.body || {};
  const session = await Session.findOneAndUpdate(
    { _id:req.params.id, userId:req.user.id, endedAt:{ $exists:false } },
    { endedAt:new Date(), $inc:{ interruptions } },
    { new:true }
  );
  res.json(session);
});

module.exports = router;
