import { Globe, CheckCircle, AlertTriangle, XCircle, Eye, EyeOff, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface Endpoint {
  path: string;
  method: string;
  status: 'healthy' | 'warning' | 'critical';
  latency: string;
  requests: number;
  threats: number;
  errorRate: number;
  monitoring: boolean;
  volumeData: { hour: string; reqs: number }[];
}

const generateVolumeData = () =>
  Array.from({ length: 12 }, (_, i) => ({
    hour: `${i * 2}:00`,
    reqs: Math.floor(100 + Math.random() * 600),
  }));

const initialEndpoints: Endpoint[] = [
  { path: '/api/auth/login', method: 'POST', status: 'healthy', latency: '45ms', requests: 12480, threats: 23, errorRate: 0.8, monitoring: true, volumeData: generateVolumeData() },
  { path: '/api/users', method: 'GET', status: 'healthy', latency: '32ms', requests: 8920, threats: 5, errorRate: 0.2, monitoring: true, volumeData: generateVolumeData() },
  { path: '/api/data/export', method: 'POST', status: 'warning', latency: '180ms', requests: 3200, threats: 47, errorRate: 4.5, monitoring: true, volumeData: generateVolumeData() },
  { path: '/api/admin/config', method: 'PUT', status: 'healthy', latency: '28ms', requests: 420, threats: 2, errorRate: 0.1, monitoring: true, volumeData: generateVolumeData() },
  { path: '/api/payments', method: 'POST', status: 'healthy', latency: '95ms', requests: 6700, threats: 8, errorRate: 1.2, monitoring: true, volumeData: generateVolumeData() },
  { path: '/api/v2/graphql', method: 'POST', status: 'critical', latency: '340ms', requests: 15600, threats: 89, errorRate: 8.7, monitoring: true, volumeData: generateVolumeData() },
  { path: '/api/files/upload', method: 'POST', status: 'warning', latency: '220ms', requests: 2100, threats: 31, errorRate: 3.2, monitoring: true, volumeData: generateVolumeData() },
  { path: '/api/search', method: 'GET', status: 'healthy', latency: '55ms', requests: 9400, threats: 3, errorRate: 0.3, monitoring: true, volumeData: generateVolumeData() },
];

export default function ApiEndpoints() {
  const [endpoints, setEndpoints] = useState<Endpoint[]>(initialEndpoints);
  const [selectedEndpoint, setSelectedEndpoint] = useState<string | null>(null);

  const toggleMonitoring = (path: string) => {
    setEndpoints(prev => prev.map(ep => ep.path === path ? { ...ep, monitoring: !ep.monitoring } : ep));
  };

  const statusIcons: Record<string, typeof CheckCircle> = { healthy: CheckCircle, warning: AlertTriangle, critical: XCircle };
  const statusColors: Record<string, string> = { healthy: 'text-accent', warning: 'text-warning', critical: 'text-destructive' };
  const badgeColors: Record<string, string> = { healthy: 'bg-accent/20 text-accent', warning: 'bg-warning/20 text-warning', critical: 'bg-destructive/20 text-destructive' };

  const selected = endpoints.find(ep => ep.path === selectedEndpoint);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-foreground">API Endpoints</h1>
        <p className="text-xs text-muted-foreground mt-1">Monitored endpoints, health status, and traffic volume</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Endpoints list */}
        <div className="lg:col-span-2 space-y-3">
          {endpoints.map(ep => {
            const StatusIcon = statusIcons[ep.status];
            return (
              <div
                key={ep.path}
                className={cn(
                  'rounded-lg bg-card cyber-border p-4 animate-fade-in transition-all cursor-pointer',
                  selectedEndpoint === ep.path ? 'ring-1 ring-primary/50' : 'hover:bg-secondary/30',
                  !ep.monitoring && 'opacity-50'
                )}
                onClick={() => setSelectedEndpoint(selectedEndpoint === ep.path ? null : ep.path)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <StatusIcon className={cn('w-4 h-4', statusColors[ep.status])} />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-secondary text-secondary-foreground">{ep.method}</span>
                        <span className="text-sm font-mono text-foreground">{ep.path}</span>
                      </div>
                      <div className="flex items-center gap-4 mt-1 text-[10px] text-muted-foreground">
                        <span>Latency: <span className="text-foreground">{ep.latency}</span></span>
                        <span>Requests: <span className="text-foreground">{ep.requests.toLocaleString()}</span></span>
                        <span>Threats: <span className={ep.threats > 20 ? 'text-destructive' : 'text-foreground'}>{ep.threats}</span></span>
                        <span>Error Rate: <span className={ep.errorRate > 3 ? 'text-destructive' : ep.errorRate > 1 ? 'text-warning' : 'text-accent'}>{ep.errorRate}%</span></span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={cn('px-2 py-0.5 rounded-full text-[10px] font-bold uppercase', badgeColors[ep.status])}>
                      {ep.status}
                    </span>
                    <button
                      onClick={(e) => { e.stopPropagation(); toggleMonitoring(ep.path); }}
                      className={cn('p-1.5 rounded-md transition-colors', ep.monitoring ? 'hover:bg-secondary text-accent' : 'hover:bg-secondary text-muted-foreground')}
                      title={ep.monitoring ? 'Disable Monitoring' : 'Enable Monitoring'}
                    >
                      {ep.monitoring ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Error rate bar */}
                <div className="mt-3">
                  <div className="flex items-center justify-between text-[10px] text-muted-foreground mb-1">
                    <span>Risk Score</span>
                    <span className="font-mono">{Math.min(Math.round(ep.threats / ep.requests * 1000), 100)}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className={cn('h-full rounded-full transition-all', ep.status === 'critical' ? 'bg-destructive' : ep.status === 'warning' ? 'bg-warning' : 'bg-accent')}
                      style={{ width: `${Math.min(Math.round(ep.threats / ep.requests * 1000), 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Volume chart panel */}
        <div className="rounded-lg bg-card cyber-border p-4 animate-fade-in">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-primary" />
            <h3 className="text-sm font-semibold text-foreground">Request Volume</h3>
          </div>
          {selected ? (
            <div>
              <p className="text-xs font-mono text-primary mb-3">{selected.path}</p>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={selected.volumeData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 18%, 16%)" />
                  <XAxis dataKey="hour" tick={{ fill: 'hsl(215, 15%, 50%)', fontSize: 9 }} />
                  <YAxis tick={{ fill: 'hsl(215, 15%, 50%)', fontSize: 9 }} />
                  <Tooltip contentStyle={{ background: 'hsl(220, 22%, 9%)', border: '1px solid hsl(190, 95%, 45%, 0.3)', borderRadius: 8, fontSize: 11 }} />
                  <Bar dataKey="reqs" fill="hsl(190, 95%, 45%)" radius={[2, 2, 0, 0]} name="Requests" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex items-center justify-center h-64 text-xs text-muted-foreground">
              Select an endpoint to view volume
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
