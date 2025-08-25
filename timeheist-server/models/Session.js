const { Schema, model, Types } = require("mongoose");
const sessionSchema = new Schema({
  userId: { type: Types.ObjectId, ref:"User", required:true },
  taskId: { type: Types.ObjectId, ref:"Task" },
  startedAt: { type: Date, required:true },
  endedAt: { type: Date },
  interruptions: { type: Number, default:0 },
}, { timestamps:true });
module.exports = model("Session", sessionSchema);
