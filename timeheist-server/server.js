const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const authRoutes = require("./routes/auth.routes");
const taskRoutes = require("./routes/task.routes");
const sessionRoutes = require("./routes/session.routes");
const analyticsRoutes = require("./routes/analytics.routes");
const aiRoutes = require("./routes/ai.routes");
const healthRoutes = require("./routes/health.routes"); // if added

const app = express();
app.use(express.json());

// Allow comma-separated origins in env
const allowList = (process.env.CLIENT_ORIGIN || "").split(",").map(s => s.trim()).filter(Boolean);
app.use(cors({
  origin: (origin, cb) => {
    if (!origin) return cb(null, true);                 // allow curl/postman
    if (allowList.includes(origin)) return cb(null, true);
    return cb(new Error("CORS not allowed: " + origin));
  },
  credentials: true
}));

mongoose.connect(process.env.MONGO_URI).then(()=>console.log("✅ Mongo connected")).catch(console.error);

app.get("/", (_req,res)=>res.json({ ok:true, app:"TimeHeist API" }));
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/sessions", sessionRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/health", healthRoutes); // optional

const PORT = process.env.PORT || 4000;
app.listen(PORT, ()=>console.log(`🚀 API on :${PORT}`));
