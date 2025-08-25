import API from "../lib/api";
import { useState } from "react";

export default function InsightsPanel(){
  const [loading,setLoading]=useState(false);
  const [res,setRes]=useState(null);

  const analyze = async ()=>{
    setLoading(true);
    try{
      const { data } = await API.get("/api/ai/insights");
      setRes(data);
    }finally{ setLoading(false); }
  };

  return (
    <div className="glass p-4">
      <div className="flex justify-between items-center mb-2">
        <h3 className="font-semibold">AI Insights</h3>
        <button className="btn-prim" onClick={analyze} disabled={loading}>{loading ? "Analyzing…" : "Analyze Today"}</button>
      </div>

      {!res && <p className="opacity-70">Press Analyze to see where time leaked today.</p>}

      {res?.insights && (
        <div className="space-y-3">
          <p className="opacity-90">{res.insights.waste_summary}</p>
          <div>
            <h4 className="font-semibold mb-1">Top Causes</h4>
            <ul className="list-disc ml-5">
              {res.insights.top_3_causes.map((c,i)=><li key={i}><b>{c.cause}</b> — {c.evidence} (~{c.estimated_minutes_lost}m)</li>)}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-1">Action Plan</h4>
            <ul className="list-disc ml-5">
              {res.insights.action_plan.map((a,i)=><li key={i}>{a}</li>)}
            </ul>
          </div>
        </div>
      )}

      {res?.note && !res?.insights && (
        <div className="opacity-70 text-sm">AI unavailable ({res.note}). Showing base metrics only.</div>
      )}
    </div>
  );
}
