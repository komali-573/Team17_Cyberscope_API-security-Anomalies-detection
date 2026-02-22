const express = require('express');
const router = express.Router();
const threatIntelligenceController = require('../controllers/threatIntelligenceController');

// Threat intelligence routes
router.get('/graph', threatIntelligenceController.getThreatGraph);
router.get('/stats', threatIntelligenceController.getThreatStats);

module.exports = router;
