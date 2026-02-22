/**
 * Threat Engine Service
 * Combines anomaly_score and injection_score to determine security actions
 */

class ThreatEngine {
  constructor() {
    this.thresholds = {
      BLOCK_IP: 0.85,
      REQUIRE_AUTH: 0.6,
      RATE_LIMIT: 0.4
    };
  }

  /**
   * Calculate final risk score
   * final_risk = (anomaly_score * 0.6) + (injection_score * 0.4)
   */
  calculateRisk(anomalyScore, injectionScore) {
    const anomaly = anomalyScore || 0;
    const injection = injectionScore || 0;
    return (anomaly * 0.6) + (injection * 0.4);
  }

  /**
   * Determine action based on risk scores
   */
  determineAction(anomalyScore, injectionScore, isInjectionDetected) {
    const finalRisk = this.calculateRisk(anomalyScore, injectionScore);

    // Priority 1: Injection detected
    if (isInjectionDetected) {
      if (finalRisk > this.thresholds.BLOCK_IP) {
        return {
          action: 'BLOCK_IP',
          reason: 'Injection attack detected with critical risk',
          risk: finalRisk
        };
      }
      return {
        action: 'REQUIRE_AUTH',
        reason: 'Injection pattern detected in payload',
        risk: finalRisk
      };
    }

    // Priority 2: High anomaly score
    if (finalRisk > this.thresholds.BLOCK_IP) {
      return {
        action: 'BLOCK_IP',
        reason: 'Anomaly score exceeds critical threshold',
        risk: finalRisk
      };
    }

    // Priority 3: Medium risk
    if (finalRisk > this.thresholds.REQUIRE_AUTH) {
      return {
        action: 'RATE_LIMIT',
        reason: 'Elevated risk detected, rate limiting applied',
        risk: finalRisk
      };
    }

    // Priority 4: Low risk - allow request
    return {
      action: 'ALLOW',
      reason: 'Request within normal parameters',
      risk: finalRisk
    };
  }

  /**
   * Get risk level label
   */
  getRiskLevel(riskScore) {
    if (riskScore >= 0.85) return 'CRITICAL';
    if (riskScore >= 0.6) return 'HIGH';
    if (riskScore >= 0.3) return 'MEDIUM';
    return 'LOW';
  }

  /**
   * Generate mock anomaly score based on various factors
   */
  generateAnomalyScore(endpoint, ipAddress, requestRate) {
    let score = 0;

    // Random factor for simulation
    score += Math.random() * 0.3;

    // High request rate factor
    if (requestRate > 100) {
      score += 0.4;
    } else if (requestRate > 50) {
      score += 0.2;
    } else if (requestRate > 20) {
      score += 0.1;
    }

    // Known malicious IPs (mock list)
    const maliciousIPs = ['192.168.1.100', '10.0.0.50', '172.16.0.1'];
    if (maliciousIPs.includes(ipAddress)) {
      score += 0.5;
    }

    // Sensitive endpoints
    const sensitiveEndpoints = ['/api/admin', '/api/auth', '/api/payments'];
    if (sensitiveEndpoints.some(ep => endpoint.includes(ep))) {
      score += 0.1;
    }

    return Math.min(score, 1);
  }
}

module.exports = new ThreatEngine();
