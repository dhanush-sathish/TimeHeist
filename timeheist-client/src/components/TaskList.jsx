import API from "../lib/api";

export default function TaskList({ tasks, setTasks }){
  const toggle = async (t)=>{
    const { data } = await API.patch(`/api/tasks/${t._id}`, { completed: !t.completed });
    setTasks(prev => prev.map(x=>x._id===t._id?data:x));
  };
  const del = async (t)=>{
    await API.delete(`/api/tasks/${t._id}`);
    setTasks(prev => prev.filter(x=>x._id!==t._id));
  };
  return (
    <div className="glass p-4">
      <h3 className="mb-3 font-semibold">Tasks</h3>
      <div className="space-y-2">
        {tasks.map(t=>(
          <div key={t._id} className="flex justify-between items-center border border-white/10 rounded-xl p-3">
            <div className="flex items-center gap-3">
              <input type="checkbox" checked={t.completed} onChange={()=>toggle(t)} />
              <span className={t.completed ? "line-through opacity-60" : ""}>{t.title}</span>
              <span className="text-xs opacity-60 border border-white/10 rounded px-2 py-0.5">~{t.estimateMins}m</span>
            </div>
            <button onClick={()=>del(t)} className="text-sm opacity-70 hover:opacity-100">Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}
