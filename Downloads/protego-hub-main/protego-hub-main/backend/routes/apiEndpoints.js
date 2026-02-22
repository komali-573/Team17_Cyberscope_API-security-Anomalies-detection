const express = require('express');
const router = express.Router();
const apiEndpointsController = require('../controllers/apiEndpointsController');

// API Endpoints routes
router.get('/', apiEndpointsController.getEndpoints);
router.get('/:id', apiEndpointsController.getEndpointById);
router.put('/:id', apiEndpointsController.updateEndpoint);

module.exports = router;
