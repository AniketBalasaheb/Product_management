const express = require('express');
const router = express.Router();
const uploadController = require('../controllers/upload.controller');
const { authenticateToken, authorizeAdmin } = require('../middleware/auth.middleware');

// Protected routes - Admin only
router.use(authenticateToken);
router.use(authorizeAdmin);

// Get CSV template
router.get('/template', uploadController.getCSVTemplate);

// Bulk upload products
router.post('/products', uploadController.upload, uploadController.bulkUploadProducts);

module.exports = router;
