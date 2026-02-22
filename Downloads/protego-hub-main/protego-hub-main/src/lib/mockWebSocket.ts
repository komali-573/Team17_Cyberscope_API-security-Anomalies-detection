import { useState, useEffect, useCallback } from 'react';
import { generateThreatEvent, type ThreatEvent } from './mockData';

type EventHandler = (event: ThreatEvent) => void;

export function useMockWebSocket() {
  const [events, setEvents] = useState<ThreatEvent[]>([]);
  const [isConnected, setIsConnected] = useState(true);
  const [handlers, setHandlers] = useState<EventHandler[]>([]);

  const subscribe = useCallback((handler: EventHandler) => {
    setHandlers(prev => [...prev, handler]);
    return () => setHandlers(prev => prev.filter(h => h !== handler));
  }, []);

  useEffect(() => {
    if (!isConnected) return;

    const interval = setInterval(() => {
      const event = generateThreatEvent();
      setEvents(prev => [event, ...prev].slice(0, 200));
      handlers.forEach(h => h(event));
    }, randInterval());

    return () => clearInterval(interval);
  }, [isConnected, handlers]);

  const toggleConnection = useCallback(() => {
    setIsConnected(prev => !prev);
  }, []);

  return { events, isConnected, toggleConnection, subscribe };
}

function randInterval() {
  return 800 + Math.random() * 2200;
}
