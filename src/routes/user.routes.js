const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { authenticateToken, authorizeAdmin } = require('../middleware/auth.middleware');

// All routes require authentication
router.use(authenticateToken);

// Get all users (Admin only)
router.get('/', authorizeAdmin, userController.getAllUsers);

// Get user by ID
router.get('/:id', userController.getUserById);

// Create new user (Admin only)
router.post('/', authorizeAdmin, userController.createUser);

// Update user
router.put('/:id', userController.updateUser);

// Delete user (Admin only)
router.delete('/:id', authorizeAdmin, userController.deleteUser);

// Toggle user status (Admin only)
router.patch('/:id/toggle-status', authorizeAdmin, userController.toggleUserStatus);

module.exports = router;
