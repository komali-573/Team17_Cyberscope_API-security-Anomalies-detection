const express = require('express');
const router = express.Router();
const injectionAlertsController = require('../controllers/injectionAlertsController');

// Injection alerts routes
router.get('/', injectionAlertsController.getAlerts);
router.get('/:id', injectionAlertsController.getAlertById);

module.exports = router;
