import { useEffect, useRef, useState } from 'react';
import { useWebSocket } from './Layout';
import type { ThreatEvent } from '@/lib/mockData';
import { cn } from '@/lib/utils';

export default function LiveConsole() {
  const { events } = useWebSocket();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [autoScroll, setAutoScroll] = useState(true);

  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [events, autoScroll]);

  const severityColors: Record<string, string> = {
    low: 'text-muted-foreground',
    medium: 'text-primary',
    high: 'text-warning',
    critical: 'text-destructive',
  };

  const typeLabels: Record<string, string> = {
    NEW_REQUEST: 'REQ',
    INJECTION_ALERT: 'INJ',
    ANOMALY_ALERT: 'ANO',
    SECURITY_ACTION: 'ACT',
  };

  const typeBadgeColors: Record<string, string> = {
    NEW_REQUEST: 'bg-primary/20 text-primary',
    INJECTION_ALERT: 'bg-destructive/20 text-destructive',
    ANOMALY_ALERT: 'bg-warning/20 text-warning',
    SECURITY_ACTION: 'bg-accent/20 text-accent',
  };

  return (
    <div className="rounded-lg bg-card cyber-border overflow-hidden animate-fade-in">
      <div className="flex items-center justify-between px-4 py-2 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
          <span className="text-xs font-mono text-muted-foreground">LIVE EVENT STREAM</span>
        </div>
        <span className="text-[10px] font-mono text-muted-foreground">{events.length} events</span>
      </div>
      <div ref={scrollRef} className="terminal-bg scanline h-80 overflow-y-auto p-3 space-y-1 font-mono text-xs">
        {events.slice(0, 50).map(event => (
          <div key={event.id} className="flex items-start gap-2 py-0.5 animate-slide-in-left">
            <span className="text-muted-foreground shrink-0 w-16">
              {event.timestamp.toLocaleTimeString('en-US', { hour12: false })}
            </span>
            <span className={cn('px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0', typeBadgeColors[event.type])}>
              {typeLabels[event.type]}
            </span>
            <span className={cn('flex-1', severityColors[event.severity])}>
              {event.message}
            </span>
          </div>
        ))}
        {events.length === 0 && (
          <div className="text-muted-foreground cursor-blink">Awaiting events...</div>
        )}
      </div>
    </div>
  );
}
