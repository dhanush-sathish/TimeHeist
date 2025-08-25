const router = require("express").Router();
const auth = require("../middleware/auth");
const Task = require("../models/Task");


router.use(auth);

router.get("/", async (req,res)=>{
  const tasks = await Task.find({ userId:req.user.id }).sort("-createdAt");
  res.json(tasks);
});

router.post("/", async (req,res)=>{
  const t = await Task.create({ userId:req.user.id, ...req.body });
  res.json(t);
});

router.patch("/:id", async (req,res)=>{
  const t = await Task.findOneAndUpdate(
    { _id:req.params.id, userId:req.user.id },
    req.body, { new:true }
  );
  res.json(t);
});

router.delete("/:id", async (req,res)=>{
  await Task.deleteOne({ _id:req.params.id, userId:req.user.id });
  res.json({ ok:true });
});

module.exports = router;
