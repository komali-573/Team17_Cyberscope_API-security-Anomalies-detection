const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

// User routes
router.get('/profile', userController.getProfile);
router.put('/profile', userController.updateProfile);
router.post('/change-password', userController.changePassword);

module.exports = router;
