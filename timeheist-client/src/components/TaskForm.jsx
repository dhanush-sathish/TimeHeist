import { useState } from "react";
import API from "../lib/api";

export default function TaskForm({ onAdd }){
  const [title,setTitle]=useState("");
  const [estimateMins,setEstimate]=useState(30);

  const add = async (e)=>{
    e.preventDefault();
    const { data } = await API.post("/api/tasks",{ title, estimateMins, tags:[], priority:"medium" });
    onAdd(data); setTitle(""); setEstimate(30);
  };

  return (
    <form onSubmit={add} className="glass p-4 flex gap-3 items-end">
      <div className="flex-1">
        <label className="block text-xs opacity-70 mb-1">Task</label>
        <input className="w-full bg-transparent border border-white/10 rounded-xl px-3 py-2 focus:outline-none focus:border-white/20"
               value={title} onChange={e=>setTitle(e.target.value)} placeholder="Write math notes…" required/>
      </div>
      <div>
        <label className="block text-xs opacity-70 mb-1">Estimate (min)</label>
        <input type="number" min={5} step={5} className="w-28 bg-transparent border border-white/10 rounded-xl px-3 py-2"
               value={estimateMins} onChange={e=>setEstimate(+e.target.value)} />
      </div>
      <button className="btn-prim">Add</button>
    </form>
  );
}
