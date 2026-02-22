import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface RiskCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  variant?: 'default' | 'danger' | 'warning' | 'safe';
  trend?: { value: string; up: boolean };
}

export default function RiskCard({ title, value, subtitle, icon: Icon, variant = 'default', trend }: RiskCardProps) {
  const variants = {
    default: 'cyber-border',
    danger: 'border border-destructive/30 threat-glow',
    warning: 'border border-warning/30 warning-glow',
    safe: 'border border-accent/30 safe-glow',
  };

  const iconColors = {
    default: 'text-primary bg-primary/10',
    danger: 'text-destructive bg-destructive/10',
    warning: 'text-warning bg-warning/10',
    safe: 'text-accent bg-accent/10',
  };

  return (
    <div className={cn('rounded-lg p-4 bg-card cyber-gradient animate-fade-in', variants[variant])}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-muted-foreground uppercase tracking-wider">{title}</p>
          <p className="text-2xl font-bold font-mono mt-1 text-foreground">{value}</p>
          {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
          {trend && (
            <p className={cn('text-xs mt-1 font-mono', trend.up ? 'text-destructive' : 'text-accent')}>
              {trend.up ? '▲' : '▼'} {trend.value}
            </p>
          )}
        </div>
        <div className={cn('p-2.5 rounded-lg', iconColors[variant])}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}
