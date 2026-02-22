import ThreatGraphViz from '@/components/ThreatGraphViz';

export default function ThreatIntelligence() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-foreground">Threat Intelligence Graph</h1>
        <p className="text-xs text-muted-foreground mt-1">Network visualization of users, endpoints, and anomalies</p>
      </div>
      <ThreatGraphViz />
    </div>
  );
}
