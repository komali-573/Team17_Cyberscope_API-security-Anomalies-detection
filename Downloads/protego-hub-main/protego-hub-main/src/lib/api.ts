const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

async function fetchAPI<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });
  
  if (!response.ok) {
    throw new Error(`API Error: ${response.statusText}`);
  }
  
  return response.json();
}

// Dashboard API
export const dashboardAPI = {
  getSummary: () => fetchAPI<{
    total_requests: number;
    anomalies_count: number;
    injection_attempts: number;
    blocked_ips: number;
    risk_status: string;
    timestamp: string;
  }>('/api/dashboard/summary'),
  
  getTraffic: () => fetchAPI<{
    data: Array<{
      timestamp: string;
      requests: number;
      blocked: number;
      anomalies: number;
      injections: number;
    }>;
    period: string;
    timestamp: string;
  }>('/api/dashboard/traffic'),
  
  getRisks: () => fetchAPI<{
    critical: number;
    high: number;
    medium: number;
    low: number;
    timestamp: string;
  }>('/api/dashboard/risks'),
  
  getTopAttacks: () => fetchAPI<{
    attacks: Array<{ type: string; count: number }>;
    timestamp: string;
  }>('/api/dashboard/top-attacks'),
};

// Logs API
export const logsAPI = {
  getLogs: (params?: { limit?: number; offset?: number; endpoint?: string; ip_address?: string }) => {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.set('limit', params.limit.toString());
    if (params?.offset) queryParams.set('offset', params.offset.toString());
    if (params?.endpoint) queryParams.set('endpoint', params.endpoint);
    if (params?.ip_address) queryParams.set('ip_address', params.ip_address);
    const query = queryParams.toString() ? `?${queryParams.toString()}` : '';
    return fetchAPI<{ logs: any[]; total: number; limit: number; offset: number }>(`/api/logs${query}`);
  },
  
  ingestLog: (data: {
    endpoint: string;
    ip_address: string;
    payload?: any;
    status_code?: number;
    method?: string;
  }) => fetchAPI<any>('/api/logs', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
};

// Injection Alerts API
export const injectionAlertsAPI = {
  getAlerts: (params?: { limit?: number; offset?: number; risk_level?: string }) => {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.set('limit', params.limit.toString());
    if (params?.offset) queryParams.set('offset', params.offset.toString());
    if (params?.risk_level) queryParams.set('risk_level', params.risk_level);
    const query = queryParams.toString() ? `?${queryParams.toString()}` : '';
    return fetchAPI<{ alerts: any[]; total: number; limit: number; offset: number }>(`/api/injection-alerts${query}`);
  },
  
  getAlertById: (id: string) => fetchAPI<any>(`/api/injection-alerts/${id}`),
};

// API Endpoints API
export const apiEndpointsAPI = {
  getEndpoints: () => fetchAPI<{
    endpoints: Array<{
      endpoint_id: number;
      endpoint_name: string;
      status: string;
      risk_score: number;
      request_count: number;
      error_rate: number;
      last_activity?: string;
    }>;
    total: number;
    timestamp: string;
  }>('/api/api-endpoints'),
  
  getEndpointById: (id: string) => fetchAPI<any>(`/api/api-endpoints/${id}`),
  
  updateEndpoint: (id: string, data: { status: string }) => fetchAPI<any>(`/api/api-endpoints/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
};

// Security Policies API
export const securityPoliciesAPI = {
  getPolicies: () => fetchAPI<{
    policies: Array<{
      policy_id: number;
      condition_field: string;
      operator: string;
      value: string;
      action: string;
      created_at: string;
    }>;
    total: number;
    timestamp: string;
  }>('/api/security-policies'),
  
  createPolicy: (data: {
    condition_field: string;
    operator: string;
    value: string;
    action: string;
  }) => fetchAPI<any>('/api/security-policies', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  
  updatePolicy: (id: string, data: {
    condition_field: string;
    operator: string;
    value: string;
    action: string;
  }) => fetchAPI<any>(`/api/security-policies/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  
  deletePolicy: (id: string) => fetchAPI<any>(`/api/security-policies/${id}`, {
    method: 'DELETE',
  }),
};

// Threat Intelligence API
export const threatIntelligenceAPI = {
  getThreatGraph: () => fetchAPI<{
    nodes: Array<{ id: string; type: string; risk: number }>;
    edges: Array<{ source: string; target: string; type?: string }>;
    timestamp: string;
  }>('/api/threat-graph'),
  
  getThreatStats: () => fetchAPI<{
    total_endpoints: number;
    high_risk_endpoints: number;
    blocked_attackers: number;
    active_users: number;
    timestamp: string;
  }>('/api/threat-graph/stats'),
};

// User API
export const userAPI = {
  getProfile: () => fetchAPI<any>('/api/user/profile'),
  
  updateProfile: (data: { email?: string; settings?: any }) => fetchAPI<any>('/api/user/profile', {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  
  changePassword: (data: { current_password: string; new_password: string }) => fetchAPI<any>('/api/user/change-password', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
};
