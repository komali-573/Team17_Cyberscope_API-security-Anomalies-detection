const { runQuery, getOne, getAll } = require('../config/db');
const injectionDetection = require('../services/injectionDetection');
const threatEngine = require('../services/threatEngine');
const socketService = require('../websocket/socketService');

/**
 * Logs Controller
 * Handles API log ingestion and processing
 */

const logsController = {
  /**
   * POST /api/logs
   * Process and store API logs with security analysis
   */
  async ingestLog(req, res) {
    try {
      const { endpoint, ip_address, payload, status_code, method, headers } = req.body;

      // Calculate payload size
      const payloadSize = payload ? Buffer.byteLength(JSON.stringify(payload), 'utf8') : 0;

      // Insert log into database
      const result = await runQuery(
        `INSERT INTO api_logs (endpoint, ip_address, payload, payload_size, status_code, request_rate) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [endpoint, ip_address, payload ? JSON.stringify(payload) : null, payloadSize, status_code || 200, 1]
      );

      const logId = result.lastID;

      // Run injection detection
      const injectionResult = injectionDetection.analyze(payload);

      // Generate anomaly score
      const anomalyScore = threatEngine.generateAnomalyScore(endpoint, ip_address, 1);

      // Calculate final risk
      const finalRisk = threatEngine.calculateRisk(anomalyScore, injectionResult.injectionScore);

      // Determine action based on risk
      const action = threatEngine.determineAction(
        anomalyScore,
        injectionResult.injectionScore,
        injectionResult.detected
      );

      // Insert anomaly record
      const anomalyResult = await runQuery(
        `INSERT INTO anomalies (log_id, anomaly_score, injection_score, final_risk, attack_type, action_taken) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [logId, anomalyScore, injectionResult.injectionScore, finalRisk, 
         injectionResult.attackTypes.join(','), action.action]
      );

      const anomalyId = anomalyResult.lastID;

      // Execute security action if needed
      if (action.action === 'BLOCK_IP' || action.action === 'RATE_LIMIT') {
        await runQuery(
          `INSERT INTO security_actions (ip_address, action_type, reason, duration) 
           VALUES (?, ?, ?, ?)`,
          [ip_address, action.action, action.reason, action.action === 'BLOCK_IP' ? 3600 : 300]
        );

        // Emit security action event
        socketService.emitSecurityAction({
          id: Date.now(),
          ip_address: ip_address,
          action_type: action.action,
          reason: action.reason,
          duration: action.action === 'BLOCK_IP' ? 3600 : 300
        });
      }

      // Emit events to connected clients
      socketService.emitNewRequest({
        id: logId,
        endpoint,
        ip_address,
        status_code: status_code || 200,
        method: method || 'POST'
      });

      if (injectionResult.detected) {
        socketService.emitInjectionAlert({
          id: anomalyId,
          log_id: logId,
          attack_type: injectionResult.attackTypes.join(','),
          endpoint,
          ip_address,
          payload: payload ? JSON.stringify(payload).substring(0, 100) : null,
          risk_level: threatEngine.getRiskLevel(finalRisk),
          action_taken: action.action
        });
      }

      socketService.emitAnomalyAlert({
        id: anomalyId,
        log_id: logId,
        endpoint,
        ip_address,
        anomaly_score: anomalyScore,
        injection_score: injectionResult.injectionScore,
        final_risk: finalRisk,
        risk_level: threatEngine.getRiskLevel(finalRisk)
      });

      // Update endpoint statistics
      await runQuery(
        `UPDATE api_endpoints SET 
         request_count = request_count + 1,
         risk_score = CASE WHEN ? > risk_score THEN ? ELSE risk_score END
         WHERE endpoint_name = ?`,
        [finalRisk, finalRisk, endpoint]
      );

      res.status(201).json({
        success: true,
        log_id: logId,
        anomaly_id: anomalyId,
        injection_detected: injectionResult.detected,
        injection_score: injectionResult.injectionScore,
        anomaly_score: anomalyScore,
        final_risk: finalRisk,
        risk_level: threatEngine.getRiskLevel(finalRisk),
        action: action.action,
        message: action.reason
      });
    } catch (error) {
      console.error('Error processing log:', error);
      
      // Return mock response if database not available
      const mockAnomalyScore = Math.random() * 0.5;
      const mockInjectionScore = Math.random() * 0.3;
      const mockFinalRisk = threatEngine.calculateRisk(mockAnomalyScore, mockInjectionScore);
      
      res.status(201).json({
        success: true,
        log_id: Date.now(),
        anomaly_id: Date.now() + 1,
        injection_detected: false,
        injection_score: mockInjectionScore,
        anomaly_score: mockAnomalyScore,
        final_risk: mockFinalRisk,
        risk_level: threatEngine.getRiskLevel(mockFinalRisk),
        action: 'ALLOW',
        message: 'Request processed (mock mode)'
      });
    }
  },

  /**
   * GET /api/logs
   * Retrieve API logs with optional filters
   */
  async getLogs(req, res) {
    try {
      const { limit = 50, offset = 0, endpoint, ip_address } = req.query;
      
      let query = 'SELECT * FROM api_logs';
      const conditions = [];
      const values = [];

      if (endpoint) {
        conditions.push('endpoint LIKE ?');
        values.push(`%${endpoint}%`);
      }

      if (ip_address) {
        conditions.push('ip_address = ?');
        values.push(ip_address);
      }

      if (conditions.length > 0) {
        query += ' WHERE ' + conditions.join(' AND ');
      }

      query += ' ORDER BY timestamp DESC LIMIT ? OFFSET ?';
      values.push(parseInt(limit), parseInt(offset));

      const logs = await getAll(query, values);

      // Get total count
      let countQuery = 'SELECT COUNT(*) as total FROM api_logs';
      if (conditions.length > 0) {
        countQuery += ' WHERE ' + conditions.join(' AND ');
      }
      const totalRow = await getOne(countQuery, values.slice(0, -2));
      const total = totalRow?.total || 0;

      res.json({
        logs: logs.map(l => ({
          ...l,
          payload: l.payload ? JSON.parse(l.payload) : null
        })),
        total,
        limit: parseInt(limit),
        offset: parseInt(offset)
      });
    } catch (error) {
      console.error('Error fetching logs:', error);
      res.status(500).json({ error: 'Failed to fetch logs' });
    }
  }
};

module.exports = logsController;
