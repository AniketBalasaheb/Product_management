const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/category.controller');
const { authenticateToken, authorizeAdmin } = require('../middleware/auth.middleware');

// Public routes
router.get('/active', categoryController.getActiveCategories);

// Protected routes
router.use(authenticateToken);

// Get all categories
router.get('/', categoryController.getAllCategories);

// Get category by ID
router.get('/:id', categoryController.getCategoryById);

// Admin only routes
router.post('/', authorizeAdmin, categoryController.createCategory);
router.put('/:id', authorizeAdmin, categoryController.updateCategory);
router.delete('/:id', authorizeAdmin, categoryController.deleteCategory);
router.patch('/:id/toggle-status', authorizeAdmin, categoryController.toggleCategoryStatus);

module.exports = router;
