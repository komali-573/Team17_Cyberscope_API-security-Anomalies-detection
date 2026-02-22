/**
 * Event Simulator Service
 * Generates mock real-time events for demonstration
 */

const socketService = require('../websocket/socketService');
const { pool } = require('../config/db');
const threatEngine = require('./threatEngine');
const injectionDetection = require('./injectionDetection');

class EventSimulator {
  constructor() {
    this.intervals = [];
    this.isRunning = false;
    this.counters = {
      requests: 0,
      injections: 0,
      anomalies: 0
    };
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;

    console.log('Starting event simulator...');

    // Simulate new requests every 2-5 seconds
    this.intervals.push(setInterval(() => this.simulateNewRequest(), 3000));

    // Simulate injection alerts every 10-15 seconds
    this.intervals.push(setInterval(() => this.simulateInjectionAlert(), 12000));

    // Simulate anomaly alerts every 8-12 seconds
    this.intervals.push(setInterval(() => this.simulateAnomalyAlert(), 10000));

    // Simulate security actions every 15-20 seconds
    this.intervals.push(setInterval(() => this.simulateSecurityAction(), 18000));

    // Dashboard updates every 5 seconds
    this.intervals.push(setInterval(() => this.emitDashboardUpdate(), 5000));

    // Threat graph updates every 10 seconds
    this.intervals.push(setInterval(() => this.emitThreatGraphUpdate(), 10000));
  }

  stop() {
    this.intervals.forEach(interval => clearInterval(interval));
    this.intervals = [];
    this.isRunning = false;
    console.log('Event simulator stopped');
  }

  async simulateNewRequest() {
    const endpoints = [
      '/api/users', '/api/auth/login', '/api/payments', '/api/data/export',
      '/api/admin/dashboard', '/api/search', '/api/products', '/api/orders'
    ];
    const ips = ['192.168.1.10', '10.0.0.5', '172.16.0.20', '192.168.1.100'];
    const statuses = [200, 200, 200, 200, 201, 204, 400, 401, 404, 500];

    const endpoint = endpoints[Math.floor(Math.random() * endpoints.length)];
    const ip = ips[Math.floor(Math.random() * ips.length)];
    const statusCode = statuses[Math.floor(Math.random() * statuses.length)];
    const requestRate = Math.floor(Math.random() * 100);

    const data = {
      id: ++this.counters.requests,
      endpoint,
      ip_address: ip,
      status_code: statusCode,
      request_rate: requestRate,
      method: ['GET', 'POST', 'PUT', 'DELETE'][Math.floor(Math.random() * 4)]
    };

    socketService.emitNewRequest(data);
  }

  async simulateInjectionAlert() {
    const attackTypes = ['SQL_INJECTION', 'XSS', 'COMMAND_INJECTION'];
    const endpoints = [
      '/api/users', '/api/auth/login', '/api/search', '/api/data/export'
    ];

    const attackType = attackTypes[Math.floor(Math.random() * attackTypes.length)];
    const endpoint = endpoints[Math.floor(Math.random() * endpoints.length)];
    const ip = `192.168.1.${Math.floor(Math.random() * 255)}`;

    const payloads = {
      SQL_INJECTION: "'; DROP TABLE users; --",
      XSS: '<script>alert("XSS")</script>',
      COMMAND_INJECTION: '; cat /etc/passwd'
    };

    const data = {
      id: ++this.counters.injections,
      attack_type: attackType,
      endpoint,
      ip_address: ip,
      payload: payloads[attackType],
      risk_level: threatEngine.getRiskLevel(Math.random() * 0.5 + 0.5),
      action_taken: Math.random() > 0.5 ? 'BLOCK_IP' : 'REQUIRE_AUTH'
    };

    socketService.emitInjectionAlert(data);
  }

  async simulateAnomalyAlert() {
    const endpoints = [
      '/api/users', '/api/admin/*', '/api/auth/*', '/api/payments'
    ];

    const anomalyScore = Math.random();
    const injectionScore = Math.random() * 0.3;
    const finalRisk = threatEngine.calculateRisk(anomalyScore, injectionScore);

    const data = {
      id: ++this.counters.anomalies,
      endpoint: endpoints[Math.floor(Math.random() * endpoints.length)],
      ip_address: `10.0.0.${Math.floor(Math.random() * 255)}`,
      anomaly_score: anomalyScore,
      injection_score: injectionScore,
      final_risk: finalRisk,
      risk_level: threatEngine.getRiskLevel(finalRisk)
    };

    socketService.emitAnomalyAlert(data);
  }

  async simulateSecurityAction() {
    const actionTypes = ['BLOCK_IP', 'RATE_LIMIT', 'REQUIRE_AUTH', 'LOG_ALERT'];
    const reasons = [
      'Suspicious request pattern detected',
      'Multiple failed authentication attempts',
      'SQL injection attempt blocked',
      'Rate limit exceeded',
      'Unusual request frequency'
    ];

    const actionType = actionTypes[Math.floor(Math.random() * actionTypes.length)];
    const ip = `192.168.1.${Math.floor(Math.random() * 255)}`;

    const data = {
      id: Date.now(),
      ip_address: ip,
      action_type: actionType,
      reason: reasons[Math.floor(Math.random() * reasons.length)],
      duration: actionType === 'BLOCK_IP' ? 3600 : 300
    };

    socketService.emitSecurityAction(data);
  }

  async emitDashboardUpdate() {
    try {
      const [[totalRequests]] = await pool.query('SELECT COUNT(*) as count FROM api_logs');
      const [[anomaliesCount]] = await pool.query('SELECT COUNT(*) as count FROM anomalies');
      const [[blockedIps]] = await pool.query("SELECT COUNT(*) as count FROM security_actions WHERE action_type = 'BLOCK_IP'");

      const data = {
        total_requests: totalRequests?.count || this.counters.requests,
        anomalies_count: anomaliesCount?.count || this.counters.anomalies,
        injection_attempts: this.counters.injections,
        blocked_ips: blockedIps?.count || 0,
        risk_status: Math.random() > 0.7 ? 'HIGH' : 'NORMAL'
      };

      socketService.emitDashboardUpdate(data);
    } catch (error) {
      // Fallback mock data if DB not available
      socketService.emitDashboardUpdate({
        total_requests: this.counters.requests,
        anomalies_count: this.counters.anomalies,
        injection_attempts: this.counters.injections,
        blocked_ips: Math.floor(Math.random() * 10),
        risk_status: Math.random() > 0.7 ? 'HIGH' : 'NORMAL'
      });
    }
  }

  emitThreatGraphUpdate() {
    const nodes = [
      { id: 'user1', type: 'user', risk: 0.2 },
      { id: 'user2', type: 'user', risk: 0.8 },
      { id: 'endpoint1', type: 'endpoint', risk: 0.3 },
      { id: 'endpoint2', type: 'endpoint', risk: 0.9 },
      { id: 'endpoint3', type: 'endpoint', risk: 0.1 },
      { id: 'attacker1', type: 'attacker', risk: 1.0 }
    ];

    const edges = [
      { source: 'user1', target: 'endpoint1' },
      { source: 'user2', target: 'endpoint2' },
      { source: 'attacker1', target: 'endpoint2' },
      { source: 'attacker1', target: 'endpoint3' }
    ];

    socketService.emitThreatGraphUpdate({ nodes, edges });
  }
}

module.exports = new EventSimulator();
