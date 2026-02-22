import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { generateTrafficData } from '@/lib/mockData';
import { useMemo } from 'react';

export default function ApiTrafficChart() {
  const data = useMemo(() => generateTrafficData(), []);

  return (
    <div className="rounded-lg bg-card cyber-gradient cyber-border p-4 animate-fade-in">
      <h3 className="text-sm font-semibold text-foreground mb-4">API Traffic Overview</h3>
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="reqGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(190, 95%, 45%)" stopOpacity={0.3} />
              <stop offset="95%" stopColor="hsl(190, 95%, 45%)" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="threatGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(0, 85%, 55%)" stopOpacity={0.3} />
              <stop offset="95%" stopColor="hsl(0, 85%, 55%)" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="blockGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(38, 92%, 50%)" stopOpacity={0.3} />
              <stop offset="95%" stopColor="hsl(38, 92%, 50%)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 18%, 16%)" />
          <XAxis dataKey="time" tick={{ fill: 'hsl(215, 15%, 50%)', fontSize: 10 }} tickLine={false} />
          <YAxis tick={{ fill: 'hsl(215, 15%, 50%)', fontSize: 10 }} tickLine={false} />
          <Tooltip
            contentStyle={{ background: 'hsl(220, 22%, 9%)', border: '1px solid hsl(190, 95%, 45%, 0.3)', borderRadius: 8, fontSize: 12 }}
            labelStyle={{ color: 'hsl(210, 20%, 90%)' }}
          />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Area type="monotone" dataKey="requests" stroke="hsl(190, 95%, 45%)" fill="url(#reqGrad)" strokeWidth={2} name="Requests" />
          <Area type="monotone" dataKey="threats" stroke="hsl(0, 85%, 55%)" fill="url(#threatGrad)" strokeWidth={2} name="Threats" />
          <Area type="monotone" dataKey="blocked" stroke="hsl(38, 92%, 50%)" fill="url(#blockGrad)" strokeWidth={2} name="Blocked" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
