import { useEffect, useRef, useState } from "react";
import API from "../lib/api";

export default function TimerWidget({ tasks }){
  const [running,setRunning]=useState(null);
  const [secs,setSecs]=useState(0);
  const [taskId,setTaskId]=useState("");
  const tickRef = useRef();

  useEffect(()=>{
    if(!running) return;
    tickRef.current = setInterval(()=>setSecs(s=>s+1), 1000);
    return ()=>clearInterval(tickRef.current);
  },[running]);

  const start = async ()=>{
    const { data } = await API.post("/api/sessions/start",{ taskId: taskId || null });
    setRunning(data); setSecs(0);
  };
  const stop = async ()=>{
    if(!running) return;
    await API.post(`/api/sessions/stop/${running._id}`,{ interruptions: 0 });
    setRunning(null); setSecs(0);
  };

  return (
    <div className="glass p-4 flex items-center gap-3">
      <select value={taskId} onChange={e=>setTaskId(e.target.value)} className="bg-transparent border border-white/10 rounded-xl px-3 py-2">
        <option value="">No task selected</option>
        {tasks.map(t=><option key={t._id} value={t._id}>{t.title}</option>)}
      </select>
      {!running
        ? <button onClick={start} className="btn-prim">Start Focus</button>
        : <button onClick={stop} className="btn">Stop ({Math.floor(secs/60)}m {secs%60}s)</button>}
    </div>
  );
}
