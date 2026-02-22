const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');

// Dashboard routes
router.get('/summary', dashboardController.getSummary);
router.get('/traffic', dashboardController.getTraffic);
router.get('/risks', dashboardController.getRisks);
router.get('/top-attacks', dashboardController.getTopAttacks);

module.exports = router;
