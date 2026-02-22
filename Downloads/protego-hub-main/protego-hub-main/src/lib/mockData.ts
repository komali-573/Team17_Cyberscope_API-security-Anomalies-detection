export interface ThreatEvent {
  id: string;
  timestamp: Date;
  type: 'NEW_REQUEST' | 'INJECTION_ALERT' | 'ANOMALY_ALERT' | 'SECURITY_ACTION';
  message: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  source_ip?: string;
  endpoint?: string;
}

export interface InjectionAlert {
  id: string;
  timestamp: Date;
  attack_type: string;
  endpoint: string;
  payload: string;
  risk_level: 'low' | 'medium' | 'high' | 'critical';
  action_taken: string;
  source_ip: string;
}

export interface ActiveConnection {
  id: string;
  source_ip: string;
  endpoint: string;
  method: string;
  status: 'active' | 'blocked' | 'suspicious';
  duration: string;
  requests: number;
}

export interface SecurityPolicy {
  id: string;
  name: string;
  condition: string;
  action: string;
  enabled: boolean;
  hits: number;
}

const ENDPOINTS = ['/api/auth/login', '/api/users', '/api/data/export', '/api/admin/config', '/api/payments', '/api/v2/graphql', '/api/files/upload', '/api/search'];
const ATTACK_TYPES = ['SQL Injection', 'XSS', 'CSRF', 'Path Traversal', 'Command Injection', 'LDAP Injection', 'NoSQL Injection', 'Header Injection'];
const IPS = ['192.168.1.42', '10.0.0.115', '172.16.0.88', '203.0.113.45', '198.51.100.12', '45.33.32.156', '91.189.92.10', '185.220.101.1'];
const ACTIONS = ['Blocked', 'Rate Limited', 'Quarantined', 'Flagged', 'Captcha Triggered', 'IP Banned'];
const PAYLOADS = [
  "' OR 1=1 --",
  "<script>alert('xss')</script>",
  "../../etc/passwd",
  "; rm -rf /",
  "{{constructor.constructor('return this')()}}",
  "${7*7}",
  "admin' AND SLEEP(5)--",
  "%00/admin",
];

const rand = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const randNum = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

export function generateThreatEvent(): ThreatEvent {
  const types: ThreatEvent['type'][] = ['NEW_REQUEST', 'INJECTION_ALERT', 'ANOMALY_ALERT', 'SECURITY_ACTION'];
  const type = rand(types);
  const severities: ThreatEvent['severity'][] = ['low', 'medium', 'high', 'critical'];
  const ip = rand(IPS);
  const endpoint = rand(ENDPOINTS);

  const messages: Record<ThreatEvent['type'], string[]> = {
    NEW_REQUEST: [`GET ${endpoint} from ${ip}`, `POST ${endpoint} from ${ip}`, `API request to ${endpoint}`],
    INJECTION_ALERT: [`${rand(ATTACK_TYPES)} detected on ${endpoint}`, `Malicious payload blocked at ${endpoint}`, `Injection attempt from ${ip}`],
    ANOMALY_ALERT: [`Anomalous traffic pattern from ${ip}`, `Rate limit exceeded on ${endpoint}`, `Unusual authentication pattern detected`],
    SECURITY_ACTION: [`IP ${ip} blocked automatically`, `Rate limiter engaged on ${endpoint}`, `Auto-patched vulnerability on ${endpoint}`],
  };

  return {
    id: Math.random().toString(36).slice(2, 10),
    timestamp: new Date(),
    type,
    message: rand(messages[type]),
    severity: type === 'INJECTION_ALERT' ? rand(['high', 'critical']) : rand(severities),
    source_ip: ip,
    endpoint,
  };
}

export function generateInjectionAlerts(count: number): InjectionAlert[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `inj-${i}`,
    timestamp: new Date(Date.now() - randNum(0, 86400000)),
    attack_type: rand(ATTACK_TYPES),
    endpoint: rand(ENDPOINTS),
    payload: rand(PAYLOADS),
    risk_level: rand(['medium', 'high', 'critical'] as const),
    action_taken: rand(ACTIONS),
    source_ip: rand(IPS),
  }));
}

export function generateConnections(count: number): ActiveConnection[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `conn-${i}`,
    source_ip: rand(IPS),
    endpoint: rand(ENDPOINTS),
    method: rand(['GET', 'POST', 'PUT', 'DELETE']),
    status: rand(['active', 'active', 'active', 'suspicious', 'blocked'] as const),
    duration: `${randNum(1, 300)}s`,
    requests: randNum(1, 500),
  }));
}

export function generateTrafficData() {
  const now = Date.now();
  return Array.from({ length: 24 }, (_, i) => {
    const hour = new Date(now - (23 - i) * 3600000);
    return {
      time: hour.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      requests: randNum(200, 1200),
      threats: randNum(5, 80),
      blocked: randNum(3, 60),
    };
  });
}

export function generateHeatmapData() {
  return ENDPOINTS.map(ep => ({
    endpoint: ep.replace('/api/', ''),
    hours: Array.from({ length: 12 }, () => randNum(0, 100)),
  }));
}

export const defaultPolicies: SecurityPolicy[] = [
  { id: '1', name: 'High Anomaly Block', condition: 'anomaly_score > 0.85', action: 'block_ip', enabled: true, hits: 342 },
  { id: '2', name: 'Rate Limit Enforcer', condition: 'requests_per_min > 100', action: 'rate_limit', enabled: true, hits: 1205 },
  { id: '3', name: 'SQL Injection Guard', condition: 'payload contains SQL patterns', action: 'block_and_log', enabled: true, hits: 89 },
  { id: '4', name: 'Geo Block', condition: 'country in blocked_list', action: 'deny_access', enabled: false, hits: 0 },
  { id: '5', name: 'Auth Brute Force', condition: 'failed_auth > 5 in 60s', action: 'captcha_then_block', enabled: true, hits: 567 },
];

export const autonomousActions = [
  { time: '2 min ago', action: 'Blocked IP 185.220.101.1', reason: 'SQL injection attempt', severity: 'critical' as const },
  { time: '5 min ago', action: 'Rate limited /api/auth/login', reason: 'Brute force detected', severity: 'high' as const },
  { time: '12 min ago', action: 'Quarantined request payload', reason: 'XSS pattern matched', severity: 'high' as const },
  { time: '18 min ago', action: 'Auto-rotated API key #4782', reason: 'Anomaly score 0.92', severity: 'medium' as const },
  { time: '31 min ago', action: 'Updated WAF rules', reason: 'New attack vector detected', severity: 'medium' as const },
  { time: '45 min ago', action: 'Flagged user session #8812', reason: 'Unusual access pattern', severity: 'low' as const },
];

export const threatGraphNodes = [
  { id: 'user1', label: 'Admin User', type: 'user' as const, x: 400, y: 100, anomaly: false },
  { id: 'user2', label: 'API Client', type: 'user' as const, x: 150, y: 200, anomaly: false },
  { id: 'user3', label: 'Attacker', type: 'user' as const, x: 650, y: 180, anomaly: true },
  { id: 'user4', label: 'Bot Network', type: 'user' as const, x: 700, y: 350, anomaly: true },
  { id: 'ep1', label: '/auth/login', type: 'endpoint' as const, x: 300, y: 300, anomaly: false },
  { id: 'ep2', label: '/data/export', type: 'endpoint' as const, x: 500, y: 280, anomaly: true },
  { id: 'ep3', label: '/admin/config', type: 'endpoint' as const, x: 200, y: 400, anomaly: false },
  { id: 'ep4', label: '/users', type: 'endpoint' as const, x: 550, y: 420, anomaly: false },
  { id: 'ep5', label: '/payments', type: 'endpoint' as const, x: 400, y: 480, anomaly: false },
];

export const threatGraphEdges = [
  { from: 'user1', to: 'ep1' }, { from: 'user1', to: 'ep3' },
  { from: 'user2', to: 'ep1' }, { from: 'user2', to: 'ep4' }, { from: 'user2', to: 'ep5' },
  { from: 'user3', to: 'ep2' }, { from: 'user3', to: 'ep1' }, { from: 'user3', to: 'ep4' },
  { from: 'user4', to: 'ep2' }, { from: 'user4', to: 'ep4' }, { from: 'user4', to: 'ep5' },
];
