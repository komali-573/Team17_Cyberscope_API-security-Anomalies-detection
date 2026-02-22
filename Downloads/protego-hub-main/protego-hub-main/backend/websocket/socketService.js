/**
 * Socket.IO Service
 * Handles real-time WebSocket events for the frontend
 */

const SocketIO = require('socket.io');

class SocketService {
  constructor() {
    this.io = null;
    this.connectedClients = new Set();
  }

  initialize(server) {
    this.io = SocketIO(server, {
      cors: {
        origin: '*',
        methods: ['GET', 'POST']
      },
      pingTimeout: 60000,
      pingInterval: 25000
    });

    this.io.on('connection', (socket) => {
      console.log(`Client connected: ${socket.id}`);
      this.connectedClients.add(socket.id);

      socket.on('disconnect', () => {
        console.log(`Client disconnected: ${socket.id}`);
        this.connectedClients.delete(socket.id);
      });

      // Handle client events
      socket.on('subscribe', (channel) => {
        socket.join(channel);
        console.log(`Client ${socket.id} subscribed to ${channel}`);
      });

      socket.on('unsubscribe', (channel) => {
        socket.leave(channel);
        console.log(`Client ${socket.id} unsubscribed from ${channel}`);
      });
    });

    console.log('Socket.IO service initialized');
    return this.io;
  }

  /**
   * Emit new request event
   */
  emitNewRequest(data) {
    this.io?.emit('NEW_REQUEST', {
      ...data,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Emit injection alert event
   */
  emitInjectionAlert(data) {
    this.io?.emit('INJECTION_ALERT', {
      ...data,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Emit anomaly alert event
   */
  emitAnomalyAlert(data) {
    this.io?.emit('ANOMALY_ALERT', {
      ...data,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Emit security action event
   */
  emitSecurityAction(data) {
    this.io?.emit('SECURITY_ACTION', {
      ...data,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Emit dashboard update event
   */
  emitDashboardUpdate(data) {
    this.io?.emit('DASHBOARD_UPDATE', {
      ...data,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Emit threat graph update
   */
  emitThreatGraphUpdate(data) {
    this.io?.emit('THREAT_GRAPH_UPDATE', {
      ...data,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Broadcast to specific channel
   */
  broadcastToChannel(channel, event, data) {
    this.io?.to(channel).emit(event, {
      ...data,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Get connected clients count
   */
  getClientCount() {
    return this.connectedClients.size;
  }
}

module.exports = new SocketService();
