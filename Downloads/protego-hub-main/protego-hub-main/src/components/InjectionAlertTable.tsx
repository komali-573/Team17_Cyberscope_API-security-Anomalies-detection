import { generateInjectionAlerts } from '@/lib/mockData';
import { useMemo, useState } from 'react';
import { cn } from '@/lib/utils';
import { ChevronDown, ChevronRight, Search, Filter } from 'lucide-react';

export default function InjectionAlertTable() {
  const alerts = useMemo(() => generateInjectionAlerts(25), []);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState<string>('all');

  const filtered = useMemo(() => {
    return alerts.filter(a => {
      const matchesSearch = searchQuery === '' ||
        a.endpoint.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.source_ip.includes(searchQuery) ||
        a.attack_type.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesRisk = riskFilter === 'all' || a.risk_level === riskFilter;
      return matchesSearch && matchesRisk;
    });
  }, [alerts, searchQuery, riskFilter]);

  const riskBadge = (level: string) => {
    const colors: Record<string, string> = {
      low: 'bg-muted text-muted-foreground',
      medium: 'bg-primary/20 text-primary',
      high: 'bg-warning/20 text-warning',
      critical: 'bg-destructive/20 text-destructive',
    };
    return colors[level] || colors.low;
  };

  return (
    <div className="rounded-lg bg-card cyber-border overflow-hidden animate-fade-in">
      {/* Header with search and filters */}
      <div className="px-4 py-3 border-b border-border space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-foreground">Injection Alerts</h3>
          <span className="text-[10px] font-mono text-muted-foreground">{filtered.length} results</span>
        </div>
        <div className="flex items-center gap-3">
          {/* Search */}
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search endpoint, IP, or attack type..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-md bg-secondary text-foreground text-xs border border-border focus:border-primary focus:outline-none placeholder:text-muted-foreground"
            />
          </div>
          {/* Risk Filter */}
          <div className="flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-muted-foreground" />
            {['all', 'critical', 'high', 'medium'].map(level => (
              <button
                key={level}
                onClick={() => setRiskFilter(level)}
                className={cn(
                  'px-2.5 py-1 rounded-md text-[10px] font-bold uppercase transition-colors',
                  riskFilter === level
                    ? level === 'critical' ? 'bg-destructive/20 text-destructive'
                      : level === 'high' ? 'bg-warning/20 text-warning'
                      : level === 'medium' ? 'bg-primary/20 text-primary'
                      : 'bg-secondary text-foreground'
                    : 'bg-muted/50 text-muted-foreground hover:text-foreground'
                )}
              >
                {level}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border">
              <th className="w-8 px-2 py-2.5"></th>
              <th className="text-left px-4 py-2.5 text-muted-foreground font-medium">Time</th>
              <th className="text-left px-4 py-2.5 text-muted-foreground font-medium">Attack Type</th>
              <th className="text-left px-4 py-2.5 text-muted-foreground font-medium">Endpoint</th>
              <th className="text-left px-4 py-2.5 text-muted-foreground font-medium">Source IP</th>
              <th className="text-left px-4 py-2.5 text-muted-foreground font-medium">Risk</th>
              <th className="text-left px-4 py-2.5 text-muted-foreground font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(alert => (
              <>
                <tr
                  key={alert.id}
                  className={cn(
                    'border-b border-border/50 hover:bg-secondary/50 transition-colors cursor-pointer',
                    expandedId === alert.id && 'bg-secondary/30'
                  )}
                  onClick={() => setExpandedId(expandedId === alert.id ? null : alert.id)}
                >
                  <td className="px-2 py-2.5 text-muted-foreground">
                    {expandedId === alert.id ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-muted-foreground">
                    {alert.timestamp.toLocaleTimeString('en-US', { hour12: false })}
                  </td>
                  <td className="px-4 py-2.5 text-foreground">{alert.attack_type}</td>
                  <td className="px-4 py-2.5 font-mono text-primary">{alert.endpoint}</td>
                  <td className="px-4 py-2.5 font-mono text-muted-foreground">{alert.source_ip}</td>
                  <td className="px-4 py-2.5">
                    <span className={cn('px-2 py-0.5 rounded-full text-[10px] font-bold uppercase', riskBadge(alert.risk_level))}>
                      {alert.risk_level}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-accent">{alert.action_taken}</td>
                </tr>
                {/* Expanded payload detail */}
                {expandedId === alert.id && (
                  <tr key={`${alert.id}-detail`} className="border-b border-border/50">
                    <td colSpan={7} className="px-6 py-4 bg-secondary/20">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Payload</p>
                          <div className="terminal-bg rounded-md p-3 font-mono text-xs text-destructive border border-destructive/20">
                            {alert.payload}
                          </div>
                        </div>
                        <div className="space-y-3">
                          <div>
                            <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Attack Vector</p>
                            <p className="text-xs text-foreground">{alert.attack_type} targeting <span className="text-primary font-mono">{alert.endpoint}</span></p>
                          </div>
                          <div>
                            <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Source</p>
                            <p className="text-xs font-mono text-foreground">{alert.source_ip}</p>
                          </div>
                          <div>
                            <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Response</p>
                            <span className={cn('px-2 py-0.5 rounded text-[10px] font-bold', 'bg-accent/20 text-accent')}>
                              {alert.action_taken}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
