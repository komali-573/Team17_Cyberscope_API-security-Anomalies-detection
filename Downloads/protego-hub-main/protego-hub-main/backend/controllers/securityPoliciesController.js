const { runQuery, getOne, getAll } = require('../config/db');

/**
 * Security Policies Controller
 * Handles security policy management
 */

const securityPoliciesController = {
  /**
   * GET /api/security-policies
   * Returns all security policies
   */
  async getPolicies(req, res) {
    try {
      const policies = await getAll(`
        SELECT * FROM security_policies ORDER BY created_at DESC
      `);

      res.json({
        policies: policies.map(p => ({
          policy_id: p.policy_id,
          condition_field: p.condition_field,
          operator: p.operator,
          value: p.value,
          action: p.action,
          created_at: p.created_at
        })),
        total: policies.length,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error fetching policies:', error);
      // Return default policies
      res.json({
        policies: [
          {
            policy_id: 1,
            condition_field: 'anomaly_score',
            operator: '>',
            value: '0.85',
            action: 'BLOCK_IP',
            created_at: new Date().toISOString()
          },
          {
            policy_id: 2,
            condition_field: 'injection_score',
            operator: '>',
            value: '0.5',
            action: 'REQUIRE_AUTH',
            created_at: new Date().toISOString()
          },
          {
            policy_id: 3,
            condition_field: 'request_rate',
            operator: '>',
            value: '100',
            action: 'RATE_LIMIT',
            created_at: new Date().toISOString()
          }
        ],
        total: 3,
        timestamp: new Date().toISOString()
      });
    }
  },

  /**
   * POST /api/security-policies
   * Create a new security policy
   */
  async createPolicy(req, res) {
    try {
      const { condition_field, operator, value, action } = req.body;

      // Validate required fields
      if (!condition_field || !operator || !value || !action) {
        return res.status(400).json({ error: 'All fields are required' });
      }

      // Validate operator
      const validOperators = ['>', '<', '>=', '<=', '=', '!='];
      if (!validOperators.includes(operator)) {
        return res.status(400).json({ error: 'Invalid operator' });
      }

      // Validate action
      const validActions = ['BLOCK_IP', 'RATE_LIMIT', 'REQUIRE_AUTH', 'LOG_ALERT', 'ALLOW'];
      if (!validActions.includes(action)) {
        return res.status(400).json({ error: 'Invalid action' });
      }

      const result = await runQuery(
        `INSERT INTO security_policies (condition_field, operator, value, action) VALUES (?, ?, ?, ?)`,
        [condition_field, operator, value, action]
      );

      res.status(201).json({
        success: true,
        policy_id: result.lastID,
        message: 'Security policy created successfully'
      });
    } catch (error) {
      console.error('Error creating policy:', error);
      res.status(500).json({ error: 'Failed to create policy' });
    }
  },

  /**
   * PUT /api/security-policies/:id
   * Update a security policy
   */
  async updatePolicy(req, res) {
    try {
      const { id } = req.params;
      const { condition_field, operator, value, action } = req.body;

      await runQuery(
        `UPDATE security_policies SET condition_field = ?, operator = ?, value = ?, action = ? WHERE policy_id = ?`,
        [condition_field, operator, value, action, id]
      );

      res.json({
        success: true,
        message: 'Security policy updated successfully'
      });
    } catch (error) {
      console.error('Error updating policy:', error);
      res.status(500).json({ error: 'Failed to update policy' });
    }
  },

  /**
   * DELETE /api/security-policies/:id
   * Delete a security policy
   */
  async deletePolicy(req, res) {
    try {
      const { id } = req.params;

      await runQuery(`DELETE FROM security_policies WHERE policy_id = ?`, [id]);

      res.json({
        success: true,
        message: 'Security policy deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting policy:', error);
      res.status(500).json({ error: 'Failed to delete policy' });
    }
  }
};

module.exports = securityPoliciesController;
