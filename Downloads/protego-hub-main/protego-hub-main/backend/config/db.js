const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '..', 'database.sqlite');
const db = new sqlite3.Database(dbPath);

const initDatabase = () => {
  return new Promise((resolve) => {
    db.serialize(() => {
      // Users table
      db.run(`
        CREATE TABLE IF NOT EXISTS users (
          user_id INTEGER PRIMARY KEY AUTOINCREMENT,
          email TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          role TEXT DEFAULT 'user',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // API Logs table
      db.run(`
        CREATE TABLE IF NOT EXISTS api_logs (
          log_id INTEGER PRIMARY KEY AUTOINCREMENT,
          timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
          endpoint TEXT,
          ip_address TEXT,
          payload TEXT,
          payload_size INTEGER,
          status_code INTEGER,
          request_rate INTEGER DEFAULT 1
        )
      `);

      // Anomalies table
      db.run(`
        CREATE TABLE IF NOT EXISTS anomalies (
          anomaly_id INTEGER PRIMARY KEY AUTOINCREMENT,
          log_id INTEGER,
          anomaly_score REAL,
          injection_score REAL,
          final_risk REAL,
          attack_type TEXT,
          action_taken TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (log_id) REFERENCES api_logs(log_id)
        )
      `);

      // Security Actions table
      db.run(`
        CREATE TABLE IF NOT EXISTS security_actions (
          action_id INTEGER PRIMARY KEY AUTOINCREMENT,
          ip_address TEXT,
          action_type TEXT,
          reason TEXT,
          duration INTEGER,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Security Policies table
      db.run(`
        CREATE TABLE IF NOT EXISTS security_policies (
          policy_id INTEGER PRIMARY KEY AUTOINCREMENT,
          condition_field TEXT,
          operator TEXT,
          value TEXT,
          action TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // API Endpoints table
      db.run(`
        CREATE TABLE IF NOT EXISTS api_endpoints (
          endpoint_id INTEGER PRIMARY KEY AUTOINCREMENT,
          endpoint_name TEXT,
          status TEXT DEFAULT 'active',
          risk_score REAL DEFAULT 0,
          request_count INTEGER DEFAULT 0,
          error_rate REAL DEFAULT 0
        )
      `);

      // Insert default endpoints if empty
      db.get('SELECT COUNT(*) as count FROM api_endpoints', (err, row) => {
        if (row && row.count === 0) {
          const defaultEndpoints = [
            ['/api/users', 'active', 0.1, 0, 0],
            ['/api/auth/login', 'active', 0.2, 0, 0],
            ['/api/payments', 'active', 0.5, 0, 0],
            ['/api/data/export', 'active', 0.3, 0, 0],
            ['/api/admin/*', 'active', 0.4, 0, 0]
          ];
          const stmt = db.prepare('INSERT INTO api_endpoints (endpoint_name, status, risk_score, request_count, error_rate) VALUES (?, ?, ?, ?, ?)');
          defaultEndpoints.forEach(ep => stmt.run(ep));
          stmt.finalize();
        }
      });

      // Insert default admin user if not exists
      db.get('SELECT COUNT(*) as count FROM users', (err, row) => {
        if (row && row.count === 0) {
          const bcrypt = require('bcryptjs');
          const hashedPassword = bcrypt.hashSync('admin123', 10);
          db.run('INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)', ['admin@security.com', hashedPassword, 'admin']);
        }
      });

      console.log('Database initialized successfully');
    });

    // Resolve after serialized operations complete
    setTimeout(() => resolve(), 500);
  });
};

// Helper function to run queries
const runQuery = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
};

const getOne = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

const getAll = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

module.exports = { db, initDatabase, runQuery, getOne, getAll };
