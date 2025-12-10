const express = require('express');
const router = express.Router();
const productController = require('../controllers/product.controller');
const { authenticateToken, authorizeAdmin } = require('../middleware/auth.middleware');

// Public routes
router.get('/search', productController.searchProducts);
router.get('/', productController.getAllProducts);
router.get('/category/:categoryId', productController.getProductsByCategory);
router.get('/:id', productController.getProductById);

// Protected routes
router.use(authenticateToken);

// Admin only routes
router.post('/', authorizeAdmin, productController.createProduct);
router.put('/:id', authorizeAdmin, productController.updateProduct);
router.delete('/:id', authorizeAdmin, productController.deleteProduct);
router.patch('/:id/toggle-status', authorizeAdmin, productController.toggleProductStatus);

module.exports = router;
