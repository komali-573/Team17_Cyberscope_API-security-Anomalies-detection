/**
 * Injection Detection Service
 * Detects SQL injection, XSS, and command injection attacks
 */

const INJECTION_PATTERNS = {
  sql: [
    /(\bSELECT\b|\bUNION\b|\bINSERT\b|\bUPDATE\b|\bDELETE\b|\bDROP\b|\bCREATE\b|\bALTER\b)/i,
    /(\bOR\b|\bAND\b)\s+(\d+=\d+|'[^']*'='[^']*')/i,
    /(\bOR\b|\bAND\b)\s+1\s*=\s*1/i,
    /(union\s+select|union\s+all\s+select)/i,
    /('\s*OR\s*'|"\s*OR\s*")/i,
    /(\bEXEC\b|\bEXECUTE\b|\bSCRIPT\b)/i,
    /(--|\/\*|\*\/)/,
    /(0x[0-9a-f]+)/i
  ],
  xss: [
    /<script[^>]*>.*?<\/script>/gi,
    /<iframe[^>]*>.*?<\/iframe>/gi,
    /javascript:/gi,
    /on\w+\s*=/gi,
    /<img[^>]+onerror/gi,
    /<svg[^>]*onload/gi,
    /(alert\(|prompt\(|confirm\()/gi
  ],
  command: [
    /(;|\||`|\$\()/,
    /\b(cat|ls|dir|rm|del|mkdir|cd|wget|curl|nc|netcat)\b/i,
    /(\&\&|\|\|)/
  ]
};

class InjectionDetectionService {
  constructor() {
    this.attackTypes = [];
  }

  analyze(payload) {
    if (!payload) {
      return { detected: false, injectionScore: 0, attackTypes: [] };
    }

    const payloadStr = String(payload);
    const detectedTypes = [];
    let maxScore = 0;

    // Check SQL injection patterns
    for (const pattern of INJECTION_PATTERNS.sql) {
      if (pattern.test(payloadStr)) {
        detectedTypes.push('SQL_INJECTION');
        maxScore = Math.max(maxScore, 0.95);
        break;
      }
    }

    // Check XSS patterns
    for (const pattern of INJECTION_PATTERNS.xss) {
      if (pattern.test(payloadStr)) {
        detectedTypes.push('XSS');
        maxScore = Math.max(maxScore, 0.9);
        break;
      }
    }

    // Check command injection patterns
    for (const pattern of INJECTION_PATTERNS.command) {
      if (pattern.test(payloadStr)) {
        detectedTypes.push('COMMAND_INJECTION');
        maxScore = Math.max(maxScore, 0.85);
        break;
      }
    }

    // Additional heuristic checks
    if (payloadStr.length > 5000) {
      detectedTypes.push('PAYLOAD_TOO_LARGE');
      maxScore = Math.max(maxScore, 0.3);
    }

    // Check for encoded payloads
    if (this.isEncoded(payloadStr)) {
      detectedTypes.push('ENCODED_PAYLOAD');
      maxScore = Math.max(maxScore, 0.4);
    }

    return {
      detected: detectedTypes.length > 0,
      injectionScore: maxScore,
      attackTypes: [...new Set(detectedTypes)]
    };
  }

  isEncoded(payload) {
    // Check for common encoding patterns
    const encodedPatterns = [
      /%[0-9a-f]{2}/i,  // URL encoding
      /&#x?[0-9a-f]+;/i, // HTML encoding
      /base64/i // Base64 indicator
    ];

    return encodedPatterns.some(pattern => pattern.test(payload));
  }

  getRiskLevel(score) {
    if (score >= 0.85) return 'CRITICAL';
    if (score >= 0.6) return 'HIGH';
    if (score >= 0.3) return 'MEDIUM';
    return 'LOW';
  }
}

module.exports = new InjectionDetectionService();
