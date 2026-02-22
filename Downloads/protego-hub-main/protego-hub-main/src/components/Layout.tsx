import { Outlet } from 'react-router-dom';
import AppSidebar from './AppSidebar';
import TopNavbar from './TopNavbar';
import { useMockWebSocket } from '@/lib/mockWebSocket';
import { createContext, useContext, useState, useEffect } from 'react';
import type { ThreatEvent } from '@/lib/mockData';
import { useToast } from '@/hooks/use-toast';

interface WebSocketContextType {
  events: ThreatEvent[];
  isConnected: boolean;
  toggleConnection: () => void;
  subscribe: (handler: (e: ThreatEvent) => void) => () => void;
}

const WebSocketContext = createContext<WebSocketContextType | null>(null);

export function useWebSocket() {
  const ctx = useContext(WebSocketContext);
  if (!ctx) throw new Error('useWebSocket must be used within Layout');
  return ctx;
}

export default function Layout() {
  const ws = useMockWebSocket();
  const [threatCount, setThreatCount] = useState(17);
  const { toast } = useToast();

  useEffect(() => {
    const unsub = ws.subscribe((event) => {
      if (event.severity === 'high' || event.severity === 'critical') {
        setThreatCount(prev => prev + 1);
      }

      // Global alert toasts for critical events
      if (event.severity === 'critical') {
        toast({
          title: event.type === 'INJECTION_ALERT' ? '🛡️ Injection Detected' : event.type === 'ANOMALY_ALERT' ? '⚠️ Anomaly Alert' : '🔒 Security Action',
          description: event.message,
          variant: 'destructive',
        });
      }
    });
    return unsub;
  }, [ws.subscribe, toast]);

  return (
    <WebSocketContext.Provider value={ws}>
      <div className="flex h-screen w-full overflow-hidden">
        <AppSidebar />
        <div className="flex flex-col flex-1 overflow-hidden">
          <TopNavbar threatCount={threatCount} isConnected={ws.isConnected} />
          <main className="flex-1 overflow-auto p-6">
            <Outlet />
          </main>
        </div>
      </div>
    </WebSocketContext.Provider>
  );
}
