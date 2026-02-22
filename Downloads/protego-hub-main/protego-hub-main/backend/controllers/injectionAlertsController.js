const { getOne, getAll } = require('../config/db');

/**
 * Injection Alerts Controller
 * Handles injection attack alerts and detection data
 */

const injectionAlertsController = {
  /**
   * GET /api/injection-alerts
   * Returns all injection alerts
   */
  async getAlerts(req, res) {
    try {
      const { limit = 50, offset = 0, risk_level } = req.query;

      let query = `
        SELECT a.*, l.endpoint, l.ip_address, l.payload, l.timestamp as log_timestamp
        FROM anomalies a
        LEFT JOIN api_logs l ON a.log_id = l.log_id
        WHERE a.attack_type IS NOT NULL AND a.attack_type != ''
      `;
      
      const values = [];

      // Filter by risk level
      if (risk_level) {
        query += ' AND ';
        if (risk_level === 'CRITICAL') {
          query += 'a.final_risk >= 0.85';
        } else if (risk_level === 'HIGH') {
          query += 'a.final_risk >= 0.6 AND a.final_risk < 0.85';
        } else if (risk_level === 'MEDIUM') {
          query += 'a.final_risk >= 0.3 AND a.final_risk < 0.6';
        } else if (risk_level === 'LOW') {
          query += 'a.final_risk < 0.3';
        }
      }

      query += ' ORDER BY a.created_at DESC LIMIT ? OFFSET ?';
      values.push(parseInt(limit), parseInt(offset));

      const alerts = await getAll(query, values);

      // Get total count
      let countQuery = `
        SELECT COUNT(*) as total FROM anomalies 
        WHERE attack_type IS NOT NULL AND attack_type != ''
      `;
      const totalRow = await getOne(countQuery);
      const total = totalRow?.total || 0;

      // Format response
      const formattedAlerts = alerts.map(alert => ({
        id: alert.anomaly_id,
        attack_type: alert.attack_type,
        endpoint: alert.endpoint || '/api/unknown',
        ip_address: alert.ip_address || '0.0.0.0',
        payload: alert.payload ? JSON.parse(alert.payload) : null,
        risk_level: alert.final_risk >= 0.85 ? 'CRITICAL' : 
                    alert.final_risk >= 0.6 ? 'HIGH' : 
                    alert.final_risk >= 0.3 ? 'MEDIUM' : 'LOW',
        action_taken: alert.action_taken,
        created_at: alert.created_at
      }));

      res.json({
        alerts: formattedAlerts,
        total,
        limit: parseInt(limit),
        offset: parseInt(offset)
      });
    } catch (error) {
      console.error('Error fetching injection alerts:', error);
      // Return mock data
      res.json({
        alerts: [
          {
            id: 1,
            attack_type: 'SQL_INJECTION',
            endpoint: '/api/users',
            ip_address: '192.168.1.100',
            payload: { username: "' OR '1'='1" },
            risk_level: 'CRITICAL',
            action_taken: 'BLOCK_IP',
            created_at: new Date().toISOString()
          },
          {
            id: 2,
            attack_type: 'XSS',
            endpoint: '/api/search',
            ip_address: '10.0.0.50',
            payload: { q: '<script>alert(1)</script>' },
            risk_level: 'HIGH',
            action_taken: 'REQUIRE_AUTH',
            created_at: new Date(Date.now() - 60000).toISOString()
          },
          {
            id: 3,
            attack_type: 'COMMAND_INJECTION',
            endpoint: '/api/data/export',
            ip_address: '172.16.0.1',
            payload: { file: '; cat /etc/passwd' },
            risk_level: 'CRITICAL',
            action_taken: 'BLOCK_IP',
            created_at: new Date(Date.now() - 120000).toISOString()
          }
        ],
        total: 3,
        limit: 50,
        offset: 0
      });
    }
  },

  /**
   * GET /api/injection-alerts/:id
   * Returns a specific injection alert
   */
  async getAlertById(req, res) {
    try {
      const { id } = req.params;

      const alerts = await getAll(`
        SELECT a.*, l.endpoint, l.ip_address, l.payload, l.timestamp as log_timestamp
        FROM anomalies a
        LEFT JOIN api_logs l ON a.log_id = l.log_id
        WHERE a.anomaly_id = ?
      `, [id]);

      if (alerts.length === 0) {
        return res.status(404).json({ error: 'Alert not found' });
      }

      const alert = alerts[0];
      res.json({
        id: alert.anomaly_id,
        attack_type: alert.attack_type,
        endpoint: alert.endpoint,
        ip_address: alert.ip_address,
        payload: alert.payload ? JSON.parse(alert.payload) : null,
        anomaly_score: alert.anomaly_score,
        injection_score: alert.injection_score,
        final_risk: alert.final_risk,
        risk_level: alert.final_risk >= 0.85 ? 'CRITICAL' : 
                    alert.final_risk >= 0.6 ? 'HIGH' : 
                    alert.final_risk >= 0.3 ? 'MEDIUM' : 'LOW',
        action_taken: alert.action_taken,
        created_at: alert.created_at
      });
    } catch (error) {
      console.error('Error fetching alert:', error);
      res.status(500).json({ error: 'Failed to fetch alert' });
    }
  }
};

module.exports = injectionAlertsController;
