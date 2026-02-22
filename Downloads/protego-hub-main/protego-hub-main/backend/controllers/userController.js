const { runQuery, getOne, getAll } = require('../config/db');
const bcrypt = require('bcryptjs');

/**
 * User Controller
 * Handles user profile and settings
 */

const userController = {
  /**
   * GET /api/user/profile
   * Returns current user profile
   */
  async getProfile(req, res) {
    try {
      // In a real app, get user from auth middleware
      // For demo, return admin user
      const users = await getAll('SELECT * FROM users WHERE role = ?', ['admin']);

      if (users.length === 0) {
        return res.status(404).json({ error: 'User not found' });
      }

      const user = users[0];
      res.json({
        user_id: user.user_id,
        email: user.email,
        role: user.role,
        created_at: user.created_at,
        settings: {
          notifications: true,
          email_alerts: true,
          dashboard_theme: 'dark',
          refresh_interval: 5
        }
      });
    } catch (error) {
      console.error('Error fetching profile:', error);
      // Return mock data
      res.json({
        user_id: 1,
        email: 'admin@security.com',
        role: 'admin',
        created_at: new Date().toISOString(),
        settings: {
          notifications: true,
          email_alerts: true,
          dashboard_theme: 'dark',
          refresh_interval: 5
        }
      });
    }
  },

  /**
   * PUT /api/user/profile
   * Update user profile
   */
  async updateProfile(req, res) {
    try {
      const { email, settings } = req.body;

      // In a real app, get user ID from auth middleware
      const users = await getAll('SELECT * FROM users WHERE role = ?', ['admin']);

      if (users.length === 0) {
        return res.status(404).json({ error: 'User not found' });
      }

      if (email) {
        await runQuery('UPDATE users SET email = ? WHERE user_id = ?', [email, users[0].user_id]);
      }

      // Settings would typically be stored in a separate user_settings table
      // For now, we'll just return success

      res.json({
        success: true,
        message: 'Profile updated successfully'
      });
    } catch (error) {
      console.error('Error updating profile:', error);
      res.status(500).json({ error: 'Failed to update profile' });
    }
  },

  /**
   * POST /api/user/change-password
   * Change user password
   */
  async changePassword(req, res) {
    try {
      const { current_password, new_password } = req.body;

      if (!current_password || !new_password) {
        return res.status(400).json({ error: 'Current and new password are required' });
      }

      // In a real app, get user ID from auth middleware
      const users = await getAll('SELECT * FROM users WHERE role = ?', ['admin']);

      if (users.length === 0) {
        return res.status(404).json({ error: 'User not found' });
      }

      // Verify current password
      const validPassword = await bcrypt.compare(current_password, users[0].password_hash);
      if (!validPassword) {
        return res.status(401).json({ error: 'Current password is incorrect' });
      }

      // Hash new password
      const hashedPassword = await bcrypt.hash(new_password, 10);
      await runQuery('UPDATE users SET password_hash = ? WHERE user_id = ?', [hashedPassword, users[0].user_id]);

      res.json({
        success: true,
        message: 'Password changed successfully'
      });
    } catch (error) {
      console.error('Error changing password:', error);
      res.status(500).json({ error: 'Failed to change password' });
    }
  }
};

module.exports = userController;
