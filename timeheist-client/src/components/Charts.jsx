import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

export function FocusArea({ data }){
  return (
    <div className="glass p-4">
      <h3 className="mb-2 font-semibold">Focus by Hour (Today)</h3>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <XAxis dataKey="hour" />
            <YAxis />
            <Tooltip />
            <Area type="monotone" dataKey="minutes" fill="#9B5CFF" stroke="#9B5CFF" fillOpacity={0.25}/>
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function WastePie({ data }){
  const COLORS = ["#9B5CFF","#E94F65","#4ADE80","#60A5FA","#FBBF24"];
  return (
    <div className="glass p-4">
      <h3 className="mb-2 font-semibold">Waste Breakdown</h3>
      <div className="h-48">
        <ResponsiveContainer>
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" outerRadius={80}>
              {data.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]} />)}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
