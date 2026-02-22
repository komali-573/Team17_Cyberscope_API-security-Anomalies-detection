import LiveConsole from '@/components/LiveConsole';
import { useWebSocket } from '@/components/Layout';
import { generateConnections, generateTrafficData } from '@/lib/mockData';
import { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Wifi, WifiOff } from 'lucide-react';

export default function LiveMonitoring() {
  const { isConnected, toggleConnection } = useWebSocket();
  const connections = useMemo(() => generateConnections(10), []);
  const chartData = useMemo(() => generateTrafficData().slice(-12), []);

  const statusColors: Record<string, string> = {
    active: 'bg-accent/20 text-accent',
    suspicious: 'bg-warning/20 text-warning',
    blocked: 'bg-destructive/20 text-destructive',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">Live Monitoring</h1>
          <p className="text-xs text-muted-foreground mt-1">Real-time WebSocket event stream</p>
        </div>
        <button
          onClick={toggleConnection}
          className={cn(
            'flex items-center gap-2 px-4 py-2 rounded-md text-xs font-medium transition-all',
            isConnected ? 'bg-accent/10 text-accent cyber-border' : 'bg-destructive/10 text-destructive border border-destructive/30'
          )}
        >
          {isConnected ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
          {isConnected ? 'Connected' : 'Disconnected'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <LiveConsole />

        <div className="rounded-lg bg-card cyber-border p-4 animate-fade-in">
          <h3 className="text-sm font-semibold text-foreground mb-4">Real-time Attack Volume</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 18%, 16%)" />
              <XAxis dataKey="time" tick={{ fill: 'hsl(215, 15%, 50%)', fontSize: 10 }} />
              <YAxis tick={{ fill: 'hsl(215, 15%, 50%)', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: 'hsl(220, 22%, 9%)', border: '1px solid hsl(190, 95%, 45%, 0.3)', borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="threats" fill="hsl(0, 85%, 55%)" radius={[2, 2, 0, 0]} name="Threats" />
              <Bar dataKey="blocked" fill="hsl(38, 92%, 50%)" radius={[2, 2, 0, 0]} name="Blocked" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Active Connections Table */}
      <div className="rounded-lg bg-card cyber-border overflow-hidden animate-fade-in">
        <div className="px-4 py-3 border-b border-border">
          <h3 className="text-sm font-semibold text-foreground">Active Connections</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left px-4 py-2.5 text-muted-foreground font-medium">Source IP</th>
                <th className="text-left px-4 py-2.5 text-muted-foreground font-medium">Endpoint</th>
                <th className="text-left px-4 py-2.5 text-muted-foreground font-medium">Method</th>
                <th className="text-left px-4 py-2.5 text-muted-foreground font-medium">Status</th>
                <th className="text-left px-4 py-2.5 text-muted-foreground font-medium">Duration</th>
                <th className="text-left px-4 py-2.5 text-muted-foreground font-medium">Requests</th>
              </tr>
            </thead>
            <tbody>
              {connections.map(conn => (
                <tr key={conn.id} className="border-b border-border/50 hover:bg-secondary/50 transition-colors">
                  <td className="px-4 py-2.5 font-mono text-foreground">{conn.source_ip}</td>
                  <td className="px-4 py-2.5 font-mono text-primary">{conn.endpoint}</td>
                  <td className="px-4 py-2.5 font-mono text-muted-foreground">{conn.method}</td>
                  <td className="px-4 py-2.5">
                    <span className={cn('px-2 py-0.5 rounded-full text-[10px] font-bold uppercase', statusColors[conn.status])}>
                      {conn.status}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 font-mono text-muted-foreground">{conn.duration}</td>
                  <td className="px-4 py-2.5 font-mono text-foreground">{conn.requests}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
