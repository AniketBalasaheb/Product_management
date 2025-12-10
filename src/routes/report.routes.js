const express = require('express');
const router = express.Router();
const reportController = require('../controllers/report.controller');
const { authenticateToken, authorizeAdmin } = require('../middleware/auth.middleware');

// Protected routes
router.use(authenticateToken);

// Dashboard statistics
router.get('/dashboard', reportController.getDashboardStats);

// Products report
router.get('/products', reportController.getProductsReport);

// Categories report
router.get('/categories', reportController.getCategoriesReport);

// Stock report
router.get('/stock', reportController.getStockReport);

// Sales analysis (Admin only)
router.get('/sales', authorizeAdmin, reportController.getSalesAnalysis);

module.exports = router;
