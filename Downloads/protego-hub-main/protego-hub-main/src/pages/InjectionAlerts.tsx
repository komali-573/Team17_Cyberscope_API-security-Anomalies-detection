import InjectionAlertTable from '@/components/InjectionAlertTable';
import { Shield, AlertTriangle, Ban, Activity } from 'lucide-react';
import RiskCard from '@/components/RiskCard';

export default function InjectionAlerts() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-foreground">Injection Alerts</h1>
        <p className="text-xs text-muted-foreground mt-1">Detected injection attacks and autonomous responses</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <RiskCard title="Total Attacks" value="89" icon={AlertTriangle} variant="danger" />
        <RiskCard title="Blocked" value="84" icon={Ban} variant="safe" />
        <RiskCard title="Under Review" value="5" icon={Activity} variant="warning" />
        <RiskCard title="Block Rate" value="94.4%" icon={Shield} variant="safe" />
      </div>

      <InjectionAlertTable />
    </div>
  );
}
