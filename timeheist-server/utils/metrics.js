function minutes(ms){ return Math.round(ms/60000); }

function sameDay(a,b){ return new Date(a).toDateString() === new Date(b).toDateString(); }

function hourlyBucketsToday(sessions){
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0,0,0,0);
  const buckets = Array.from({length:24}).map((_,h)=>({ hour:h, minutes:0 }));
  sessions.filter(s => sameDay(s.startedAt, now)).forEach(s=>{
    const start = new Date(s.startedAt);
    const end = new Date(s.endedAt || now);
    // clamp within today
    const from = Math.max(start.getTime(), startOfDay.getTime());
    const to = Math.max(from, end.getTime());
    let cur = new Date(from);
    while(cur.getTime() < to){
      const h = cur.getHours();
      const nextHour = new Date(cur); nextHour.setHours(h+1,0,0,0);
      const sliceEnd = Math.min(nextHour.getTime(), to);
      buckets[h].minutes += minutes(sliceEnd - cur.getTime());
      cur = new Date(sliceEnd);
    }
  });
  return buckets.map(b=>({ hour: `${String(b.hour).padStart(2,"0")}:00`, minutes: b.minutes }));
}

function summarize(sessions, tasks){
  const now = new Date();
  const today = sessions.filter(s => sameDay(s.startedAt, now));

  let focusMs = 0, switches = 0;
  today.forEach(s=>{
    const end = s.endedAt ? new Date(s.endedAt) : now;
    focusMs += (end - new Date(s.startedAt));
    switches += s.interruptions || 0;
  });
  const idleMs = switches * 2 * 60000; // heuristic: 2m per interruption
  const deepWorkRatio = Math.max(0, (focusMs - idleMs)) / Math.max(1, focusMs);

  return {
    focusMinutes: minutes(focusMs),
    idleMinutes: minutes(idleMs),
    contextSwitches: switches,
    deepWorkRatio: +deepWorkRatio.toFixed(2),
    tasksCompleted: tasks.filter(t=>t.completed).length,
  };
}

function wasteBreakdown(summary){
  return [
    { name:"Context Switch", value: summary.contextSwitches || 0 },
    { name:"Idle (mins)", value: summary.idleMinutes || 0 },
    { name:"Overscope (est.)", value: Math.max(1, Math.round((summary.focusMinutes||0)/10)) },
  ];
}

module.exports = { summarize, hourlyBucketsToday, wasteBreakdown };
