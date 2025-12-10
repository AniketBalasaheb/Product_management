const multer = require('multer');
const csv = require('csv-parser');
const fs = require('fs');
const path = require('path');
const Product = require('../models/product.model');
const Category = require('../models/category.model');

// Configure multer for file upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1E9)}-${file.originalname}`;
    cb(null, uniqueName);
  }
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
    cb(null, true);
  } else {
    cb(new Error('Only CSV files are allowed'), false);
  }
};

const upload = multer({ 
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

// Bulk upload products
const bulkUploadProducts = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a CSV file'
      });
    }

    const results = [];
    const errors = [];
    let processedCount = 0;
    let successCount = 0;

    // Get all categories for validation
    const categories = await Category.find({ isActive: true });
    const categoryMap = new Map();
    categories.forEach(cat => {
      categoryMap.set(cat.name.toLowerCase(), cat._id);
      categoryMap.set(cat._id.toString(), cat._id);
    });

    return new Promise((resolve) => {
      fs.createReadStream(req.file.path)
        .pipe(csv())
        .on('data', (data) => results.push(data))
        .on('end', async () => {
          try {
            for (let i = 0; i < results.length; i++) {
              const row = results[i];
              processedCount++;

              try {
                // Validate required fields
                if (!row.name || !row.price || !row.category) {
                  errors.push({
                    row: i + 2, // +2 for header and 0-based index
                    error: 'Missing required fields (name, price, category)',
                    data: row
                  });
                  continue;
                }

                // Validate category
                const categoryId = categoryMap.get(row.category.toLowerCase()) || 
                                 categoryMap.get(row.category);
                
                if (!categoryId) {
                  errors.push({
                    row: i + 2,
                    error: `Invalid category: ${row.category}`,
                    data: row
                  });
                  continue;
                }

                // Validate price
                const price = parseFloat(row.price);
                if (isNaN(price) || price < 0) {
                  errors.push({
                    row: i + 2,
                    error: `Invalid price: ${row.price}`,
                    data: row
                  });
                  continue;
                }

                // Validate stock
                const stock = row.stock ? parseInt(row.stock) : 0;
                if (isNaN(stock) || stock < 0) {
                  errors.push({
                    row: i + 2,
                    error: `Invalid stock: ${row.stock}`,
                    data: row
                  });
                  continue;
                }

                // Check if SKU already exists
                if (row.sku) {
                  const existingProduct = await Product.findOne({ sku: row.sku });
                  if (existingProduct) {
                    errors.push({
                      row: i + 2,
                      error: `SKU already exists: ${row.sku}`,
                      data: row
                    });
                    continue;
                  }
                }

                // Prepare tags
                const tags = row.tags ? 
                  row.tags.split(',').map(tag => tag.trim().toLowerCase()).filter(tag => tag) : 
                  [];

                // Prepare dimensions
                let dimensions = {};
                if (row.length || row.width || row.height) {
                  dimensions = {
                    length: row.length ? parseFloat(row.length) : undefined,
                    width: row.width ? parseFloat(row.width) : undefined,
                    height: row.height ? parseFloat(row.height) : undefined,
                    unit: row.dimensionUnit || 'cm'
                  };
                }

                // Create product
                const product = new Product({
                  name: row.name.trim(),
                  description: row.description ? row.description.trim() : '',
                  price,
                  image: row.image || '',
                  categoryId,
                  sku: row.sku ? row.sku.trim().toUpperCase() : undefined,
                  stock,
                  weight: row.weight ? parseFloat(row.weight) : undefined,
                  dimensions: Object.keys(dimensions).length > 1 ? dimensions : undefined,
                  tags,
                  isActive: row.isActive ? row.isActive.toLowerCase() === 'true' : true
                });

                await product.save();
                successCount++;

              } catch (error) {
                errors.push({
                  row: i + 2,
                  error: error.message,
                  data: row
                });
              }
            }

            // Clean up uploaded file
            fs.unlinkSync(req.file.path);

            res.json({
              success: true,
              message: 'Bulk upload completed',
              data: {
                processed: processedCount,
                successful: successCount,
                failed: errors.length,
                errors: errors.slice(0, 10) // Return only first 10 errors
              }
            });

          } catch (error) {
            // Clean up uploaded file
            if (fs.existsSync(req.file.path)) {
              fs.unlinkSync(req.file.path);
            }

            res.status(500).json({
              success: false,
              message: 'Error processing CSV file',
              error: error.message
            });
          }
        })
        .on('error', (error) => {
          // Clean up uploaded file
          if (fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
          }

          res.status(500).json({
            success: false,
            message: 'Error reading CSV file',
            error: error.message
          });
        });
    });

  } catch (error) {
    console.error('Bulk upload error:', error);
    
    // Clean up uploaded file if it exists
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(500).json({
      success: false,
      message: 'Error during bulk upload',
      error: error.message
    });
  }
};

// Get CSV template
const getCSVTemplate = (req, res) => {
  try {
    const csvTemplate = `name,description,price,image,category,sku,stock,weight,length,width,height,dimensionUnit,tags,isActive
Sample Product 1,This is a sample product description,29.99,https://example.com/image1.jpg,Electronics,SP001,100,0.5,10,5,2,cm,"electronics,gadget",true
Sample Product 2,Another sample product,49.99,https://example.com/image2.jpg,Books,SP002,50,0.3,20,15,1,cm,"book,education",true`;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="product-upload-template.csv"');
    res.send(csvTemplate);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error generating CSV template',
      error: error.message
    });
  }
};

module.exports = {
  upload: upload.single('file'),
  bulkUploadProducts,
  getCSVTemplate
};
