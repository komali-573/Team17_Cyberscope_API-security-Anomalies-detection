const express = require('express');
const router = express.Router();
const securityPoliciesController = require('../controllers/securityPoliciesController');

// Security policies routes
router.get('/', securityPoliciesController.getPolicies);
router.post('/', securityPoliciesController.createPolicy);
router.put('/:id', securityPoliciesController.updatePolicy);
router.delete('/:id', securityPoliciesController.deletePolicy);

module.exports = router;
