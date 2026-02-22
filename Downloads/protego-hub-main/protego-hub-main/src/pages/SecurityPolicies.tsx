import { useState } from 'react';
import { defaultPolicies, type SecurityPolicy } from '@/lib/mockData';
import { cn } from '@/lib/utils';
import { Plus, Trash2, Power, ChevronDown, Save, Zap } from 'lucide-react';

interface RuleCondition {
  field: string;
  operator: string;
  value: string;
}

interface NewRule {
  name: string;
  conditions: RuleCondition[];
  action: string;
}

const FIELDS = ['anomaly_score', 'requests_per_min', 'injection_type', 'failed_auth', 'country', 'payload_size', 'response_time'];
const OPERATORS = ['>', '<', '>=', '<=', '==', '!=', 'contains', 'in'];
const ACTIONS = ['block_ip', 'rate_limit', 'require_auth', 'captcha', 'quarantine', 'log_only', 'alert_admin'];
const INJECTION_VALUES = ['SQLi', 'XSS', 'CSRF', 'Command Injection', 'Path Traversal'];

export default function PolicyBuilderForm() {
  const [policies, setPolicies] = useState<SecurityPolicy[]>(defaultPolicies);
  const [showAdd, setShowAdd] = useState(false);
  const [newRule, setNewRule] = useState<NewRule>({
    name: '',
    conditions: [{ field: 'anomaly_score', operator: '>', value: '0.85' }],
    action: 'block_ip',
  });

  const togglePolicy = (id: string) => {
    setPolicies(prev => prev.map(p => p.id === id ? { ...p, enabled: !p.enabled } : p));
  };

  const removePolicy = (id: string) => {
    setPolicies(prev => prev.filter(p => p.id !== id));
  };

  const addCondition = () => {
    setNewRule(prev => ({
      ...prev,
      conditions: [...prev.conditions, { field: 'requests_per_min', operator: '>', value: '100' }],
    }));
  };

  const updateCondition = (idx: number, updates: Partial<RuleCondition>) => {
    setNewRule(prev => ({
      ...prev,
      conditions: prev.conditions.map((c, i) => i === idx ? { ...c, ...updates } : c),
    }));
  };

  const removeCondition = (idx: number) => {
    setNewRule(prev => ({ ...prev, conditions: prev.conditions.filter((_, i) => i !== idx) }));
  };

  const savePolicy = () => {
    if (!newRule.name || newRule.conditions.length === 0) return;
    const condStr = newRule.conditions.map(c => `${c.field} ${c.operator} ${c.value}`).join(' AND ');
    setPolicies(prev => [...prev, {
      id: Math.random().toString(36).slice(2),
      name: newRule.name,
      condition: condStr,
      action: newRule.action,
      enabled: true,
      hits: 0,
    }]);
    setNewRule({ name: '', conditions: [{ field: 'anomaly_score', operator: '>', value: '0.85' }], action: 'block_ip' });
    setShowAdd(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-foreground">Security Policy Builder</h1>
        <p className="text-xs text-muted-foreground mt-1">Define autonomous response rules for threat mitigation</p>
      </div>

      <div className="space-y-4 animate-fade-in">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-foreground">{policies.filter(p => p.enabled).length} Active Rules</span>
          </div>
          <button
            onClick={() => setShowAdd(!showAdd)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-primary/10 text-primary text-xs font-medium hover:bg-primary/20 transition-colors cyber-border"
          >
            <Plus className="w-3 h-3" /> Create Rule
          </button>
        </div>

        {/* Rule Builder */}
        {showAdd && (
          <div className="rounded-lg bg-card cyber-border p-5 space-y-4">
            <p className="text-xs font-semibold text-foreground uppercase tracking-wider">New Policy Rule</p>

            <input
              placeholder="Rule name (e.g., High Risk Auto-Block)"
              value={newRule.name}
              onChange={e => setNewRule(p => ({ ...p, name: e.target.value }))}
              className="w-full px-3 py-2.5 rounded-md bg-secondary text-foreground text-xs border border-border focus:border-primary focus:outline-none"
            />

            {/* Conditions */}
            <div className="space-y-2">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Conditions</p>
              {newRule.conditions.map((cond, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  {idx > 0 && <span className="text-[10px] font-bold text-warning px-2">AND</span>}
                  {idx === 0 && <span className="text-[10px] font-bold text-muted-foreground px-2 w-9">IF</span>}
                  <select
                    value={cond.field}
                    onChange={e => updateCondition(idx, { field: e.target.value })}
                    className="px-2 py-2 rounded-md bg-secondary text-foreground text-xs border border-border focus:border-primary focus:outline-none"
                  >
                    {FIELDS.map(f => <option key={f} value={f}>{f}</option>)}
                  </select>
                  <select
                    value={cond.operator}
                    onChange={e => updateCondition(idx, { operator: e.target.value })}
                    className="px-2 py-2 rounded-md bg-secondary text-foreground text-xs border border-border focus:border-primary focus:outline-none"
                  >
                    {OPERATORS.map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                  {cond.field === 'injection_type' ? (
                    <select
                      value={cond.value}
                      onChange={e => updateCondition(idx, { value: e.target.value })}
                      className="flex-1 px-2 py-2 rounded-md bg-secondary text-foreground text-xs border border-border focus:border-primary focus:outline-none font-mono"
                    >
                      {INJECTION_VALUES.map(v => <option key={v} value={v}>{v}</option>)}
                    </select>
                  ) : (
                    <input
                      value={cond.value}
                      onChange={e => updateCondition(idx, { value: e.target.value })}
                      className="flex-1 px-2 py-2 rounded-md bg-secondary text-foreground text-xs border border-border focus:border-primary focus:outline-none font-mono"
                    />
                  )}
                  {newRule.conditions.length > 1 && (
                    <button onClick={() => removeCondition(idx)} className="p-1.5 rounded hover:bg-destructive/10 text-destructive">
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              ))}
              <button onClick={addCondition} className="text-[10px] text-primary hover:underline flex items-center gap-1">
                <Plus className="w-3 h-3" /> Add Condition (AND)
              </button>
            </div>

            {/* Action */}
            <div className="space-y-2">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">→ Action</p>
              <div className="flex flex-wrap gap-2">
                {ACTIONS.map(action => (
                  <button
                    key={action}
                    onClick={() => setNewRule(p => ({ ...p, action }))}
                    className={cn(
                      'px-3 py-1.5 rounded-md text-xs font-medium transition-all',
                      newRule.action === action
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-secondary text-muted-foreground hover:text-foreground hover:bg-secondary/80'
                    )}
                  >
                    {action.replace(/_/g, ' ')}
                  </button>
                ))}
              </div>
            </div>

            {/* Preview */}
            <div className="rounded-md bg-muted/50 p-3 font-mono text-xs">
              <span className="text-muted-foreground">IF </span>
              {newRule.conditions.map((c, i) => (
                <span key={i}>
                  {i > 0 && <span className="text-warning"> AND </span>}
                  <span className="text-primary">{c.field}</span>
                  <span className="text-foreground"> {c.operator} </span>
                  <span className="text-accent">{c.value}</span>
                </span>
              ))}
              <span className="text-muted-foreground"> → </span>
              <span className="text-warning">{newRule.action}</span>
            </div>

            <div className="flex gap-2">
              <button onClick={savePolicy} className="flex items-center gap-1.5 px-4 py-2 bg-primary text-primary-foreground rounded-md text-xs font-medium hover:bg-primary/90 transition-colors">
                <Save className="w-3 h-3" /> Save & Activate
              </button>
              <button onClick={() => setShowAdd(false)} className="px-4 py-2 bg-secondary text-secondary-foreground rounded-md text-xs hover:bg-secondary/80 transition-colors">
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Existing Policies */}
        <div className="space-y-2">
          {policies.map(policy => (
            <div key={policy.id} className={cn(
              'rounded-lg bg-card cyber-border p-4 flex items-center justify-between transition-all',
              !policy.enabled && 'opacity-50'
            )}>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-medium text-foreground">{policy.name}</span>
                  <span className={cn('px-1.5 py-0.5 rounded text-[10px] font-bold', policy.enabled ? 'bg-accent/20 text-accent' : 'bg-muted text-muted-foreground')}>
                    {policy.enabled ? 'ACTIVE' : 'DISABLED'}
                  </span>
                </div>
                <p className="text-xs font-mono text-muted-foreground">
                  IF <span className="text-primary">{policy.condition}</span> → <span className="text-warning">{policy.action}</span>
                </p>
                <p className="text-[10px] text-muted-foreground mt-1">{policy.hits} hits</p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => togglePolicy(policy.id)} className="p-2 rounded-md hover:bg-secondary transition-colors">
                  <Power className={cn('w-4 h-4', policy.enabled ? 'text-accent' : 'text-muted-foreground')} />
                </button>
                <button onClick={() => removePolicy(policy.id)} className="p-2 rounded-md hover:bg-destructive/10 transition-colors">
                  <Trash2 className="w-4 h-4 text-destructive" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
