const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { z } = require("zod");
const User = require("../models/User");
const authMiddleware = require("../middleware/auth");


const credsSchema = z.object({ email:z.string().email(), password:z.string().min(6), name:z.string().optional() });

router.post("/register", async (req,res)=>{
  const p = credsSchema.safeParse(req.body);
  if(!p.success) return res.status(400).json(p.error);
  const { email, password, name } = p.data;
  const exists = await User.findOne({ email });
  if(exists) return res.status(400).json({error:"Email in use"});
  const hash = await bcrypt.hash(password, 10);
  const user = await User.create({ email, password:hash, name });
  const token = jwt.sign({ id:user._id }, process.env.JWT_SECRET, { expiresIn:"7d" });
  res.json({ token, user:{ id:user._id, email:user.email, name:user.name } });
});

router.post("/login", async (req,res)=>{
  const p = credsSchema.pick({email:true,password:true}).safeParse(req.body);
  if(!p.success) return res.status(400).json(p.error);
  const { email, password } = p.data;
  const user = await User.findOne({ email });
  if(!user) return res.status(400).json({error:"Invalid creds"});
  const ok = await bcrypt.compare(password, user.password);
  if(!ok) return res.status(400).json({error:"Invalid creds"});
  const token = jwt.sign({ id:user._id }, process.env.JWT_SECRET, { expiresIn:"7d" });
  res.json({ token, user:{ id:user._id, email:user.email, name:user.name } });
});

router.get("/me", authMiddleware, async (req,res)=>{
  const user = await User.findById(req.user.id).select("_id email name");
  res.json(user);
});

module.exports = router;
