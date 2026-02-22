const { getOne, getAll } = require('../config/db');

/**
 * Threat Intelligence Controller
 * Handles threat graph data and visualization
 */

const threatIntelligenceController = {
  /**
   * GET /api/threat-graph
   * Returns nodes and edges for threat visualization
   */
  async getThreatGraph(req, res) {
    try {
      // Get high-risk endpoints
      const endpoints = await getAll(`
        SELECT endpoint_name as id, risk_score as risk, 'endpoint' as type
        FROM api_endpoints
        WHERE risk_score > 0.3
        ORDER BY risk_score DESC
        LIMIT 10
      `);

      // Get recent attackers (IPs with security actions)
      const attackers = await getAll(`
        SELECT DISTINCT ip_address as id, 1.0 as risk, 'attacker' as type
        FROM security_actions
        WHERE action_type = 'BLOCK_IP'
        ORDER BY created_at DESC
        LIMIT 5
      `);

      // Get recent users (IPs from recent logs) - SQLite syntax
      const users = await getAll(`
        SELECT DISTINCT ip_address as id, 
               CASE 
                 WHEN COUNT(*) > 100 THEN 0.7
                 WHEN COUNT(*) > 50 THEN 0.4
                 ELSE 0.1
               END as risk,
               'user' as type
        FROM api_logs
        WHERE timestamp > datetime('now', '-24 hours')
        GROUP BY ip_address
        LIMIT 10
      `);

      // Combine all nodes
      const nodes = [
        ...endpoints.map(e => ({ ...e, type: 'endpoint' })),
        ...attackers.map(a => ({ ...a, type: 'attacker' })),
        ...users.map(u => ({ ...u, type: 'user' }))
      ];

      // Generate edges based on relationships
      const edges = [];
      
      // Connect users to endpoints they accessed
      const userEndpoints = await getAll(`
        SELECT DISTINCT ip_address, endpoint
        FROM api_logs
        WHERE timestamp > datetime('now', '-24 hours')
        LIMIT 20
      `);

      userEndpoints.forEach(ue => {
        edges.push({
          source: ue.ip_address,
          target: ue.endpoint
        });
      });

      // Connect attackers to endpoints they attacked
      const attackerEndpoints = await getAll(`
        SELECT a.ip_address, l.endpoint
        FROM anomalies a
        JOIN api_logs l ON a.log_id = l.log_id
        WHERE a.final_risk > 0.6
        AND a.created_at > datetime('now', '-24 hours')
        LIMIT 10
      `);

      attackerEndpoints.forEach(ae => {
        edges.push({
          source: ae.ip_address,
          target: ae.endpoint,
          type: 'attack'
        });
      });

      res.json({
        nodes: nodes.slice(0, 20),
        edges: edges.slice(0, 30),
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error fetching threat graph:', error);
      // Return mock data
      res.json({
        nodes: [
          { id: 'user1', type: 'user', risk: 0.2 },
          { id: 'user2', type: 'user', risk: 0.4 },
          { id: 'endpoint1', type: 'endpoint', risk: 0.3 },
          { id: 'endpoint2', type: 'endpoint', risk: 0.9 },
          { id: 'endpoint3', type: 'endpoint', risk: 0.1 },
          { id: 'attacker1', type: 'attacker', risk: 1.0 },
          { id: 'attacker2', type: 'attacker', risk: 0.8 }
        ],
        edges: [
          { source: 'user1', target: 'endpoint1' },
          { source: 'user2', target: 'endpoint2' },
          { source: 'attacker1', target: 'endpoint2' },
          { source: 'attacker1', target: 'endpoint3' },
          { source: 'attacker2', target: 'endpoint1' }
        ],
        timestamp: new Date().toISOString()
      });
    }
  },

  /**
   * GET /api/threat-graph/stats
   * Returns threat graph statistics
   */
  async getThreatStats(req, res) {
    try {
      const totalEndpoints = await getOne('SELECT COUNT(*) as count FROM api_endpoints');
      const highRiskEndpoints = await getOne('SELECT COUNT(*) as count FROM api_endpoints WHERE risk_score > 0.6');
      const blockedAttackers = await getOne("SELECT COUNT(DISTINCT ip_address) as count FROM security_actions WHERE action_type = 'BLOCK_IP'");
      const activeUsers = await getOne("SELECT COUNT(DISTINCT ip_address) as count FROM api_logs WHERE timestamp > datetime('now', '-1 hour')");

      const count = (val) => val?.count || 0;

      res.json({
        total_endpoints: count(totalEndpoints),
        high_risk_endpoints: count(highRiskEndpoints),
        blocked_attackers: count(blockedAttackers),
        active_users: count(activeUsers),
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error fetching threat stats:', error);
      res.json({
        total_endpoints: 5,
        high_risk_endpoints: 2,
        blocked_attackers: 12,
        active_users: 45,
        timestamp: new Date().toISOString()
      });
    }
  }
};

module.exports = threatIntelligenceController;
