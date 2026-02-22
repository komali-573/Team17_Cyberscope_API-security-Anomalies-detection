require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const path = require('path');

// Import configurations
const { pool, initDatabase } = require('./config/db');

// Import services
const socketService = require('./websocket/socketService');
const eventSimulator = require('./services/eventSimulator');

// Import routes
const dashboardRoutes = require('./routes/dashboard');
const logsRoutes = require('./routes/logs');
const injectionAlertsRoutes = require('./routes/injectionAlerts');
const threatIntelligenceRoutes = require('./routes/threatIntelligence');
const apiEndpointsRoutes = require('./routes/apiEndpoints');
const securityPoliciesRoutes = require('./routes/securityPolicies');
const userRoutes = require('./routes/user');

const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// API Routes
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/logs', logsRoutes);
app.use('/api/injection-alerts', injectionAlertsRoutes);
app.use('/api/threat-intelligence', threatIntelligenceRoutes);
app.use('/api/api-endpoints', apiEndpointsRoutes);
app.use('/api/security-policies', securityPoliciesRoutes);
app.use('/api/user', userRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// WebSocket connection endpoint info
app.get('/api/websocket', (req, res) => {
  res.json({
    message: 'WebSocket server is running',
    clientCount: socketService.getClientCount(),
    endpoint: 'ws://' + (process.env.HOST || 'localhost') + ':' + (process.env.PORT || 3000)
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ 
    error: 'Internal server error',
    message: err.message 
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Initialize database and start server
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';

async function startServer() {
  try {
    // Initialize database
    console.log('Initializing database...');
    await initDatabase();
    
    // Initialize Socket.IO
    console.log('Initializing Socket.IO...');
    socketService.initialize(server);
    
    // Start event simulator for demo purposes
    console.log('Starting event simulator...');
    eventSimulator.start();
    
    // Start server
    server.listen(PORT, HOST, () => {
      console.log(`
╔═══════════════════════════════════════════════════════════╗
║   AI Autonomous API Security Control Center              ║
║   Backend Server Running                                  ║
╠═══════════════════════════════════════════════════════════╣
║   HTTP:    http://${HOST}:${PORT}                         ║
║   API:     http://${HOST}:${PORT}/api                    ║
║   WebSocket: ws://${HOST}:${PORT}                        ║
╠═══════════════════════════════════════════════════════════╣
║   Endpoints:                                              ║
║   - GET  /api/dashboard/summary                           ║
║   - GET  /api/dashboard/traffic                           ║
║   - POST /api/logs                                        ║
║   - GET  /api/injection-alerts                            ║
║   - GET  /api/threat-intelligence/graph                   ║
║   - GET  /api/api-endpoints                              ║
║   - GET  /api/security-policies                          ║
║   - GET  /api/user/profile                               ║
╚═══════════════════════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    
    // Start server anyway without database (mock mode)
    console.log('Starting in mock mode without database...');
    
    socketService.initialize(server);
    eventSimulator.start();
    
    server.listen(PORT, HOST, () => {
      console.log(`
╔═══════════════════════════════════════════════════════════╗
║   AI Autonomous API Security Control Center              ║
║   Backend Server Running (MOCK MODE)                     ║
╠═══════════════════════════════════════════════════════════╣
║   HTTP:    http://${HOST}:${PORT}                         ║
║   API:     http://${HOST}:${PORT}/api                    ║
║   WebSocket: ws://${HOST}:${PORT}                        ║
╚═══════════════════════════════════════════════════════════╝
      `);
    });
  }
}

startServer();

module.exports = { app, server };
