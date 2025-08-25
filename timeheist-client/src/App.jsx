import { useEffect, useState } from "react";
import './index.css'
import Header from "./components/Header";
import TaskForm from "./components/TaskForm";
import TaskList from "./components/TaskList";
import TimerWidget from "./components/TimerWidget";
import { FocusArea, WastePie } from "./components/Charts";
import InsightsPanel from "./components/InsightsPanel";
import API from "./lib/api";
import { useAuth } from "./store/useAuth";
import { toast } from "react-hot-toast";

function Stat({label,value}){ return (
  <div className="border border-white/10 rounded-xl p-3">
    <div className="text-xs opacity-70">{label}</div>
    <div className="text-lg font-semibold">{value}</div>
  </div>
);}

function AuthGate(){
  const { user, login, register } = useAuth();
  const [mode,setMode]=useState("login");
  const [email,setEmail]=useState(""); 
  const [password,setPassword]=useState(""); 
  const [name,setName]=useState("");
  if(user) return null;
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="glass p-6 w-full max-w-md">
        <h2 className="text-2xl font-semibold mb-4"><span style={{color:"var(--accent)"}}>Time</span>Heist</h2>
        {mode==="register" && <input value={name} onChange={e=>setName(e.target.value)} placeholder="Name" className="w-full mb-2 bg-transparent border border-white/10 rounded-xl px-3 py-2" />}
        <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email" className="w-full mb-2 bg-transparent border border-white/10 rounded-xl px-3 py-2" />
        <input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password" className="w-full mb-4 bg-transparent border border-white/10 rounded-xl px-3 py-2" />
        {mode==="login"
          ? <button className="btn-prim w-full mb-2" onClick={()=>login(email,password)}>Login</button>
          : <button className="btn-prim w-full mb-2" onClick={()=>register(name,email,password)}>Register</button>}
        <button className="btn w-full" onClick={()=>setMode(mode==="login"?"register":"login")}>
          {mode==="login" ? "Create an account" : "Have an account? Login"}
        </button>
      </div>
    </div>
  );
}

export default function App(){
  const { user, hydrate } = useAuth();
  const [tasks,setTasks]=useState([]);
  const [stats,setStats]=useState(null);

  useEffect(()=>{ hydrate(); },[]);
  
  useEffect(()=>{
    const load = async ()=>{
      const [t, a] = await Promise.all([ API.get("/api/tasks"), API.get("/api/analytics/today") ]);
      setTasks(t.data); setStats(a.data);
    };
    if(user) load();
  },[user]);

  useEffect(()=>{
    const reason = sessionStorage.getItem("th_reason");
    if (reason === "expired") {
      sessionStorage.removeItem("th_reason");
      toast?.error?.("Session expired. Please log in again.");
    }
  },[]);

  return (
    <>
      <AuthGate/>
      {user && (
        <div className="max-w-6xl mx-auto p-4 space-y-4">
          <Header />
          <div className="grid md:grid-cols-3 gap-4">
            <div className="md:col-span-2 space-y-4">
              <TaskForm onAdd={(t)=>setTasks([t,...tasks])}/>
              <TimerWidget tasks={tasks}/>
              <TaskList tasks={tasks} setTasks={setTasks}/>
            </div>

            <div className="space-y-4">
              <div className="glass p-4">
                <h3 className="font-semibold mb-2">Today</h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <Stat label="Focus (m)" value={stats?.focusMinutes ?? 0}/>
                  <Stat label="Deep Work" value={`${Math.round((stats?.deepWorkRatio ?? 0)*100)}%`}/>
                  <Stat label="Switches" value={stats?.contextSwitches ?? 0}/>
                  <Stat label="Idle (m)" value={stats?.idleMinutes ?? 0}/>
                </div>
              </div>

              <FocusArea data={stats?.hourly || []}/>
              <WastePie data={stats?.waste || []}/>
              <InsightsPanel/>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
