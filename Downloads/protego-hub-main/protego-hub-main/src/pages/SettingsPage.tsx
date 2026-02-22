import { Bell, Shield, Eye, Database, Key, Globe, Copy, RefreshCw, User, Mail } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface SettingToggle {
  id: string;
  label: string;
  description: string;
  icon: typeof Shield;
  enabled: boolean;
}

interface ApiToken {
  id: string;
  name: string;
  token: string;
  created: string;
  lastUsed: string;
}

export default function SettingsPage() {
  const { toast } = useToast();

  const [settings, setSettings] = useState<SettingToggle[]>([
    { id: '1', label: 'Auto-Block Threats', description: 'Automatically block IPs with anomaly score > 0.85', icon: Shield, enabled: true },
    { id: '2', label: 'Real-time Notifications', description: 'Push notifications for critical security events', icon: Bell, enabled: true },
    { id: '3', label: 'Deep Packet Inspection', description: 'Analyze request payloads for hidden threats', icon: Eye, enabled: false },
    { id: '4', label: 'Threat Intel Sync', description: 'Sync with external threat intelligence feeds', icon: Database, enabled: true },
    { id: '5', label: 'API Key Rotation', description: 'Auto-rotate compromised API keys', icon: Key, enabled: true },
    { id: '6', label: 'Geo-Blocking', description: 'Block traffic from restricted regions', icon: Globe, enabled: false },
  ]);

  const [tokens] = useState<ApiToken[]>([
    { id: '1', name: 'Production API Key', token: 'sk_prod_4f8a2b...c9d1', created: '2026-01-15', lastUsed: '2 min ago' },
    { id: '2', name: 'Staging API Key', token: 'sk_stag_7e3d1a...f2b8', created: '2026-02-01', lastUsed: '1 hour ago' },
    { id: '3', name: 'Monitoring Token', token: 'mon_tkn_9c5e2f...a4d7', created: '2026-02-10', lastUsed: '5 min ago' },
  ]);

  const toggle = (id: string) => {
    setSettings(prev => prev.map(s => s.id === id ? { ...s, enabled: !s.enabled } : s));
  };

  const copyToken = (token: string) => {
    navigator.clipboard.writeText(token);
    toast({ title: 'Copied', description: 'API token copied to clipboard' });
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="text-xl font-bold text-foreground">Settings</h1>
        <p className="text-xs text-muted-foreground mt-1">Configure autonomous security controls and account preferences</p>
      </div>

      {/* User Info */}
      <div className="rounded-lg bg-card cyber-border p-5 animate-fade-in">
        <h2 className="text-sm font-semibold text-foreground mb-4">User Profile</h2>
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center cyber-glow">
            <User className="w-6 h-6 text-primary" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-foreground">Admin Operator</p>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Mail className="w-3 h-3" /> sec-ops@corp.ai
            </div>
            <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-primary/20 text-primary">SUPER ADMIN</span>
          </div>
        </div>
      </div>

      {/* Security Toggles */}
      <div>
        <h2 className="text-sm font-semibold text-foreground mb-3">Security Controls</h2>
        <div className="space-y-3">
          {settings.map(setting => (
            <div key={setting.id} className="rounded-lg bg-card cyber-border p-4 flex items-center justify-between animate-fade-in">
              <div className="flex items-center gap-3">
                <div className={cn('p-2 rounded-lg', setting.enabled ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground')}>
                  <setting.icon className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{setting.label}</p>
                  <p className="text-xs text-muted-foreground">{setting.description}</p>
                </div>
              </div>
              <button
                onClick={() => toggle(setting.id)}
                className={cn('w-10 h-5 rounded-full transition-all relative', setting.enabled ? 'bg-primary' : 'bg-muted')}
              >
                <span className={cn('absolute top-0.5 w-4 h-4 rounded-full bg-foreground transition-transform', setting.enabled ? 'translate-x-5' : 'translate-x-0.5')} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* API Tokens */}
      <div>
        <h2 className="text-sm font-semibold text-foreground mb-3">API Token Management</h2>
        <div className="space-y-3">
          {tokens.map(token => (
            <div key={token.id} className="rounded-lg bg-card cyber-border p-4 animate-fade-in">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">{token.name}</p>
                  <p className="text-xs font-mono text-muted-foreground mt-0.5">{token.token}</p>
                  <div className="flex items-center gap-4 mt-1 text-[10px] text-muted-foreground">
                    <span>Created: {token.created}</span>
                    <span>Last used: {token.lastUsed}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => copyToken(token.token)} className="p-2 rounded-md hover:bg-secondary transition-colors" title="Copy">
                    <Copy className="w-3.5 h-3.5 text-muted-foreground" />
                  </button>
                  <button className="p-2 rounded-md hover:bg-secondary transition-colors" title="Rotate">
                    <RefreshCw className="w-3.5 h-3.5 text-warning" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Notification Preferences */}
      <div>
        <h2 className="text-sm font-semibold text-foreground mb-3">Notification Preferences</h2>
        <div className="rounded-lg bg-card cyber-border p-4 space-y-3 animate-fade-in">
          {[
            { label: 'Critical Alerts', desc: 'Injection detected, IP blocked', default: true },
            { label: 'Risk Escalations', desc: 'Risk level changes', default: true },
            { label: 'Weekly Reports', desc: 'Security summary digest', default: false },
            { label: 'Policy Hits', desc: 'When a policy rule triggers', default: true },
          ].map((pref, i) => (
            <NotifToggle key={i} label={pref.label} description={pref.desc} defaultEnabled={pref.default} />
          ))}
        </div>
      </div>
    </div>
  );
}

function NotifToggle({ label, description, defaultEnabled }: { label: string; description: string; defaultEnabled: boolean }) {
  const [enabled, setEnabled] = useState(defaultEnabled);
  return (
    <div className="flex items-center justify-between py-1">
      <div>
        <p className="text-xs font-medium text-foreground">{label}</p>
        <p className="text-[10px] text-muted-foreground">{description}</p>
      </div>
      <button onClick={() => setEnabled(!enabled)} className={cn('w-8 h-4 rounded-full transition-all relative', enabled ? 'bg-primary' : 'bg-muted')}>
        <span className={cn('absolute top-0.5 w-3 h-3 rounded-full bg-foreground transition-transform', enabled ? 'translate-x-4' : 'translate-x-0.5')} />
      </button>
    </div>
  );
}
