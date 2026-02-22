-- AI Autonomous API Security Control Center
-- MySQL Schema

CREATE DATABASE IF NOT EXISTS ai_api_security_center;
USE ai_api_security_center;

-- Users table
CREATE TABLE IF NOT EXISTS users (
  user_id INT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- API Logs table
CREATE TABLE IF NOT EXISTS api_logs (
  log_id INT PRIMARY KEY AUTO_INCREMENT,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  endpoint VARCHAR(500),
  ip_address VARCHAR(45),
  payload TEXT,
  payload_size INT,
  status_code INT,
  request_rate INT DEFAULT 1
);

-- Anomalies table
CREATE TABLE IF NOT EXISTS anomalies (
  anomaly_id INT PRIMARY KEY AUTO_INCREMENT,
  log_id INT,
  anomaly_score FLOAT,
  injection_score FLOAT,
  final_risk FLOAT,
  attack_type VARCHAR(100),
  action_taken VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (log_id) REFERENCES api_logs(log_id)
);

-- Security Actions table
CREATE TABLE IF NOT EXISTS security_actions (
  action_id INT PRIMARY KEY AUTO_INCREMENT,
  ip_address VARCHAR(45),
  action_type VARCHAR(50),
  reason TEXT,
  duration INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Security Policies table
CREATE TABLE IF NOT EXISTS security_policies (
  policy_id INT PRIMARY KEY AUTO_INCREMENT,
  condition_field VARCHAR(100),
  operator VARCHAR(20),
  value VARCHAR(255),
  action VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- API Endpoints table
CREATE TABLE IF NOT EXISTS api_endpoints (
  endpoint_id INT PRIMARY KEY AUTO_INCREMENT,
  endpoint_name VARCHAR(255),
  status VARCHAR(50) DEFAULT 'active',
  risk_score FLOAT DEFAULT 0,
  request_count INT DEFAULT 0,
  error_rate FLOAT DEFAULT 0,
  last_activity TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default admin user (password: admin123)
-- Password hash for 'admin123' using bcrypt
INSERT INTO users (email, password_hash, role) 
VALUES ('admin@security.com', '$2a$10$Xqwerty1234567890qwerty', 'admin')
ON DUPLICATE KEY UPDATE email=email;

-- Insert default endpoints
INSERT INTO api_endpoints (endpoint_name, status, risk_score, request_count, error_rate) VALUES
('/api/users', 'active', 0.1, 0, 0),
('/api/auth/login', 'active', 0.2, 0, 0),
('/api/payments', 'active', 0.5, 0, 0),
('/api/data/export', 'active', 0.3, 0, 0),
('/api/admin/*', 'active', 0.4, 0, 0);

-- Insert default security policies
INSERT INTO security_policies (condition_field, operator, value, action) VALUES
('anomaly_score', '>', '0.85', 'BLOCK_IP'),
('injection_score', '>', '0.5', 'REQUIRE_AUTH'),
('request_rate', '>', '100', 'RATE_LIMIT');
