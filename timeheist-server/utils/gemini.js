const axios = require("axios");
require("dotenv").config();

async function geminiInsights(payload){
  try{
    if(!process.env.GEMINI_API_KEY) return { error:"NO_KEY" };

    const endpoint = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro-latest:generateContent";

    const body = {
      contents: [{
        role: "user",
        parts: [{ text: `
You are TimeHeist, a productivity analyst. Given "base", "tasks", and "sessions",
respond with STRICT JSON only (no commentary, no code fences):

{
 "waste_summary": string,
 "top_3_causes": [{ "cause": string, "evidence": string, "estimated_minutes_lost": number }],
 "action_plan": [string, string, string],
 "scorecard": { "focus_minutes": number, "idle_minutes": number, "deep_work_ratio": number, "context_switches": number }
}

DATA:
${JSON.stringify(payload, null, 2)}
` }]
      }]
    };

    const res = await axios.post(
      `${endpoint}?key=${process.env.GEMINI_API_KEY}`,
      body,
      { headers: { "Content-Type": "application/json" }, timeout: 25000 }
    );

    const text = res.data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    const jsonStart = text.indexOf("{");
    const json = jsonStart >= 0 ? text.slice(jsonStart) : text;

    try { return JSON.parse(json); }
    catch (e) {
      console.error("❌ Gemini JSON parse error:", e.message, "\nRAW:", text);
      return { error:"PARSE_ERROR", raw:text };
    }
  }catch(err){
    // LOG EXACT ERROR
    const status = err?.response?.status;
    const data = err?.response?.data;
    console.error("❌ Gemini call failed", { status, data, msg: err.message });
    return { error:"AI_FAILED", status, data, msg: err.message };
  }
}

module.exports = { geminiInsights };
