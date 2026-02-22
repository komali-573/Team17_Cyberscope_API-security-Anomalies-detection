import { Shield, AlertTriangle, Bell, User, Wifi, WifiOff } from 'lucide-react';
import { useState, useEffect } from 'react';
import { ThemeToggle } from './ThemeToggle';

interface TopNavbarProps {
  threatCount: number;
  isConnected: boolean;
}

export default function TopNavbar({ threatCount, isConnected }: TopNavbarProps) {
  const [riskLevel, setRiskLevel] = useState<'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'>('MEDIUM');

  useEffect(() => {
    if (threatCount > 50) setRiskLevel('CRITICAL');
    else if (threatCount > 30) setRiskLevel('HIGH');
    else if (threatCount > 10) setRiskLevel('MEDIUM');
    else setRiskLevel('LOW');
  }, [threatCount]);

  const riskColors = {
    LOW: 'text-accent',
    MEDIUM: 'text-warning',
    HIGH: 'text-destructive',
    CRITICAL: 'text-destructive pulse-threat',
  };

  return (
    <header className="h-14 border-b border-border bg-card flex items-center justify-between px-6 shrink-0">
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <Shield className={`w-4 h-4 ${riskColors[riskLevel]}`} />
          <span className="text-xs text-muted-foreground">System Risk:</span>
          <span className={`text-xs font-bold ${riskColors[riskLevel]}`}>{riskLevel}</span>
        </div>

        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-warning" />
          <span className="text-xs text-muted-foreground">Active Threats:</span>
          <span className="text-xs font-mono font-bold text-warning">{threatCount}</span>
        </div>

        <div className="flex items-center gap-2">
          {isConnected ? (
            <Wifi className="w-3.5 h-3.5 text-accent" />
          ) : (
            <WifiOff className="w-3.5 h-3.5 text-destructive" />
          )}
          <span className={`text-xs font-mono ${isConnected ? 'text-accent' : 'text-destructive'}`}>
            {isConnected ? 'CONNECTED' : 'DISCONNECTED'}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <ThemeToggle />
        <button className="relative p-2 rounded-md hover:bg-secondary transition-colors">
          <Bell className="w-4 h-4 text-muted-foreground" />
          <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-destructive rounded-full text-[9px] flex items-center justify-center text-destructive-foreground font-bold">
            {Math.min(threatCount, 9)}
          </span>
        </button>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
            <User className="w-4 h-4 text-primary" />
          </div>
          <div className="hidden md:block">
            <p className="text-xs font-medium text-foreground">Admin</p>
            <p className="text-[10px] text-muted-foreground">sec-ops@corp.ai</p>
          </div>
        </div>
      </div>
    </header>
  );
}
