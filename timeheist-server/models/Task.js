const { Schema, model, Types } = require("mongoose");
const taskSchema = new Schema({
  userId: { type: Types.ObjectId, ref:"User", required:true },
  title: { type:String, required:true },
  tags: [String],
  priority: { type:String, enum:["low","medium","high"], default:"medium" },
  estimateMins: { type:Number, default:30 },
  completed: { type:Boolean, default:false },
}, { timestamps:true });
module.exports = model("Task", taskSchema);
