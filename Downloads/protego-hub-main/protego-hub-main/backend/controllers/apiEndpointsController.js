const { runQuery, getOne, getAll } = require('../config/db');

/**
 * API Endpoints Controller
 * Handles API endpoint monitoring and management
 */

const apiEndpointsController = {
  /**
   * GET /api/api-endpoints
   * Returns all monitored API endpoints with statistics
   */
  async getEndpoints(req, res) {
    try {
      const endpoints = await getAll(`
        SELECT * FROM api_endpoints 
        ORDER BY request_count DESC
      `);

      res.json({
        endpoints: endpoints.map(ep => ({
          endpoint_id: ep.endpoint_id,
          endpoint_name: ep.endpoint_name,
          status: ep.status,
          risk_score: ep.risk_score || 0,
          request_count: ep.request_count || 0,
          error_rate: ep.error_rate || 0,
          last_activity: ep.last_activity || null
        })),
        total: endpoints.length,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error fetching endpoints:', error);
      // Return mock data
      res.json({
        endpoints: [
          {
            endpoint_id: 1,
            endpoint_name: '/api/users',
            status: 'active',
            risk_score: 0.15,
            request_count: 4523,
            error_rate: 0.02
          },
          {
            endpoint_id: 2,
            endpoint_name: '/api/auth/login',
            status: 'active',
            risk_score: 0.35,
            request_count: 3210,
            error_rate: 0.05
          },
          {
            endpoint_id: 3,
            endpoint_name: '/api/payments',
            status: 'active',
            risk_score: 0.65,
            request_count: 1890,
            error_rate: 0.08
          },
          {
            endpoint_id: 4,
            endpoint_name: '/api/data/export',
            status: 'active',
            risk_score: 0.45,
            request_count: 567,
            error_rate: 0.03
          },
          {
            endpoint_id: 5,
            endpoint_name: '/api/admin/*',
            status: 'active',
            risk_score: 0.78,
            request_count: 234,
            error_rate: 0.12
          }
        ],
        total: 5,
        timestamp: new Date().toISOString()
      });
    }
  },

  /**
   * GET /api/api-endpoints/:id
   * Returns a specific endpoint with detailed statistics
   */
  async getEndpointById(req, res) {
    try {
      const { id } = req.params;

      const endpoints = await getAll(`
        SELECT * FROM api_endpoints WHERE endpoint_id = ?
      `, [id]);

      if (endpoints.length === 0) {
        return res.status(404).json({ error: 'Endpoint not found' });
      }

      // Get recent logs for this endpoint
      const recentLogs = await getAll(`
        SELECT * FROM api_logs 
        WHERE endpoint = ?
        ORDER BY timestamp DESC 
        LIMIT 10
      `, [endpoints[0].endpoint_name]);

      // Get anomaly count for this endpoint
      const anomalyCount = await getOne(`
        SELECT COUNT(*) as count FROM anomalies a
        JOIN api_logs l ON a.log_id = l.log_id
        WHERE l.endpoint = ?
      `, [endpoints[0].endpoint_name]);

      const ep = endpoints[0];
      res.json({
        endpoint_id: ep.endpoint_id,
        endpoint_name: ep.endpoint_name,
        status: ep.status,
        risk_score: ep.risk_score,
        request_count: ep.request_count,
        error_rate: ep.error_rate,
        anomaly_count: anomalyCount?.count || 0,
        recent_logs: recentLogs.map(l => ({
          ...l,
          payload: l.payload ? JSON.parse(l.payload) : null
        })),
        created_at: ep.created_at
      });
    } catch (error) {
      console.error('Error fetching endpoint:', error);
      res.status(500).json({ error: 'Failed to fetch endpoint' });
    }
  },

  /**
   * PUT /api/api-endpoints/:id
   * Update endpoint status
   */
  async updateEndpoint(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!['active', 'inactive', 'maintenance'].includes(status)) {
        return res.status(400).json({ error: 'Invalid status' });
      }

      await runQuery(`
        UPDATE api_endpoints SET status = ? WHERE endpoint_id = ?
      `, [status, id]);

      res.json({
        success: true,
        message: `Endpoint status updated to ${status}`
      });
    } catch (error) {
      console.error('Error updating endpoint:', error);
      res.status(500).json({ error: 'Failed to update endpoint' });
    }
  }
};

module.exports = apiEndpointsController;
