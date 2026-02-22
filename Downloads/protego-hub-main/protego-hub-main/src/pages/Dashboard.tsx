import { Shield, AlertTriangle, Activity, Zap } from 'lucide-react';
import RiskCard from '@/components/RiskCard';
import ApiTrafficChart from '@/components/ApiTrafficChart';
import { autonomousActions, generateHeatmapData } from '@/lib/mockData';
import { useMemo, useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface DashboardSummary {
  total_requests: number;
  anomalies_count: number;
  injection_attempts: number;
  blocked_ips: number;
  risk_status: string;
  timestamp: string;
}

interface RiskData {
  critical: number;
  high: number;
  medium: number;
  low: number;
}

export default function Dashboard() {
  const heatmap = useMemo(() => generateHeatmapData(), []);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [riskData, setRiskData] = useState<RiskData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const summaryRes = await fetch('/api/dashboard/summary');
        const risksRes = await fetch('/api/dashboard/risks');
        
        if (!summaryRes.ok || !risksRes.ok) {
          throw new Error('Failed to connect to backend');
        }
        
        const summaryData = await summaryRes.json();
        const risksData = await risksRes.json();
        
        setSummary(summaryData);
        setRiskData(risksData);
        setError(null);
      } catch (err) {
        console.error('Failed to fetch dashboard data:', err);
        setError('Using mock data - backend unavailable');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const getRiskScore = () => {
    if (!riskData) return '72.4';
    const total = riskData.critical + riskData.high + riskData.medium + riskData.low;
    if (total === 0) return '0';
    const weightedScore = (riskData.critical * 100 + riskData.high * 70 + riskData.medium * 40 + riskData.low * 20) / total;
    return weightedScore.toFixed(1);
  };

  const getActiveThreats = () => {
    if (!riskData) return '23';
    return (riskData.critical + riskData.high).toString();
  };

  const getCriticalCount = () => {
    if (!riskData) return '12 critical';
    return `${riskData.critical} critical`;
  };

  const getRequestsPerMin = () => {
    if (!summary) return '1,847';
    return Math.round(summary.total_requests / 1440).toLocaleString();
  };

  const getBlockedIps = () => {
    if (!summary) return '156';
    return summary.blocked_ips.toString();
  };

  const getVariant = () => {
    if (!summary) return 'safe';
    if (summary.risk_status === 'CRITICAL') return 'danger';
    if (summary.risk_status === 'HIGH') return 'warning';
    return 'safe';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-foreground">AI Autonomous API Security Control Center</h1>
        <p className="text-xs text-muted-foreground mt-1">
          Real-time threat monitoring and autonomous response
          {error && <span className="text-destructive ml-2">({error})</span>}
        </p>
      </div>

      {/* Risk Score Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <RiskCard 
          title="Risk Score" 
          value={loading ? '...' : getRiskScore()} 
          icon={Shield} 
          variant={getVariant()} 
          trend={{ value: '+3.2%', up: true }} 
          subtitle="Last 24h average" 
        />
        <RiskCard 
          title="Active Threats" 
          value={loading ? '...' : getActiveThreats()} 
          icon={AlertTriangle} 
          variant="danger" 
          trend={{ value: '+8', up: true }} 
          subtitle={loading ? '...' : getCriticalCount()} 
        />
        <RiskCard 
          title="Requests / min" 
          value={loading ? '...' : getRequestsPerMin()} 
          icon={Activity} 
          variant="default" 
          trend={{ value: '+12%', up: true }} 
          subtitle="Across 8 endpoints" 
        />
        <RiskCard 
          title="Auto-Blocked" 
          value={loading ? '...' : getBlockedIps()} 
          icon={Zap} 
          variant="safe" 
          trend={{ value: '-5%', up: false }} 
          subtitle="99.7% accuracy" 
        />
      </div>

      {/* Traffic Chart */}
      <ApiTrafficChart />

      {/* Heatmap + Autonomous Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Threat Heatmap */}
        <div className="rounded-lg bg-card cyber-gradient cyber-border p-4 animate-fade-in">
          <h3 className="text-sm font-semibold text-foreground mb-3">Threat Heatmap</h3>
          <div className="space-y-1.5">
            {heatmap.map(row => (
              <div key={row.endpoint} className="flex items-center gap-2">
                <span className="text-[10px] font-mono text-muted-foreground w-24 truncate">{row.endpoint}</span>
                <div className="flex gap-0.5 flex-1">
                  {row.hours.map((val, i) => (
                    <div
                      key={i}
                      className="flex-1 h-6 rounded-sm"
                      style={{
                        backgroundColor: val > 70 ? `hsla(0, 85%, 55%, ${val / 100})` : val > 40 ? `hsla(38, 92%, 50%, ${val / 100})` : `hsla(190, 95%, 45%, ${val / 100 * 0.5})`,
                      }}
                      title={`${val}% threat activity`}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2 text-[9px] text-muted-foreground">
            <span>12h ago</span><span>Now</span>
          </div>
        </div>

        {/* Recent Autonomous Actions */}
        <div className="rounded-lg bg-card cyber-gradient cyber-border p-4 animate-fade-in">
          <h3 className="text-sm font-semibold text-foreground mb-3">Recent Autonomous Actions</h3>
          <div className="space-y-3">
            {autonomousActions.map((action, i) => {
              const colors = {
                critical: 'border-destructive/30 bg-destructive/5',
                high: 'border-warning/30 bg-warning/5',
                medium: 'border-primary/30 bg-primary/5',
                low: 'border-border bg-secondary/50',
              };
              return (
                <div key={i} className={cn('rounded-md border p-3', colors[action.severity])}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-foreground">{action.action}</span>
                    <span className="text-[10px] text-muted-foreground">{action.time}</span>
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-1">{action.reason}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
