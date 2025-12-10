const Product = require('../models/product.model');
const Category = require('../models/category.model');
const User = require('../models/user.model');

// Get dashboard statistics
const getDashboardStats = async (req, res) => {
  try {
    const [
      totalProducts,
      totalCategories,
      totalUsers,
      activeProducts,
      inStockProducts,
      lowStockProducts,
      recentProducts
    ] = await Promise.all([
      Product.countDocuments(),
      Category.countDocuments(),
      User.countDocuments(),
      Product.countDocuments({ isActive: true }),
      Product.countDocuments({ stock: { $gt: 0 } }),
      Product.countDocuments({ stock: { $lte: 10, $gt: 0 } }),
      Product.find({ isActive: true })
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('categoryId', 'name')
    ]);

    res.json({
      success: true,
      data: {
        overview: {
          totalProducts,
          totalCategories,
          totalUsers,
          activeProducts,
          inStockProducts,
          lowStockProducts
        },
        recentProducts
      }
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard statistics',
      error: error.message
    });
  }
};

// Get products report
const getProductsReport = async (req, res) => {
  try {
    const {
      startDate,
      endDate,
      categoryId,
      format = 'json'
    } = req.query;

    const matchStage = { isActive: true };

    // Date filter
    if (startDate || endDate) {
      matchStage.createdAt = {};
      if (startDate) matchStage.createdAt.$gte = new Date(startDate);
      if (endDate) matchStage.createdAt.$lte = new Date(endDate);
    }

    // Category filter
    if (categoryId) {
      matchStage.categoryId = categoryId;
    }

    const products = await Product.find(matchStage)
      .populate('categoryId', 'name description')
      .sort({ createdAt: -1 });

    if (format === 'csv') {
      const csvData = products.map(product => ({
        ID: product._id,
        Name: product.name,
        Description: product.description || '',
        Price: product.price,
        Category: product.categoryId?.name || '',
        SKU: product.sku || '',
        Stock: product.stock,
        Status: product.isActive ? 'Active' : 'Inactive',
        'Created At': product.createdAt.toISOString().split('T')[0]
      }));

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="products-report.csv"');
      
      const csvHeader = Object.keys(csvData[0] || {}).join(',') + '\n';
      const csvRows = csvData.map(row => 
        Object.values(row).map(value => 
          typeof value === 'string' ? `"${value.replace(/"/g, '""')}"` : value
        ).join(',')
      ).join('\n');
      
      res.send(csvHeader + csvRows);
    } else {
      res.json({
        success: true,
        data: {
          products,
          summary: {
            total: products.length,
            totalValue: products.reduce((sum, product) => sum + (product.price * product.stock), 0),
            avgPrice: products.length > 0 ? 
              products.reduce((sum, product) => sum + product.price, 0) / products.length : 0
          }
        }
      });
    }
  } catch (error) {
    console.error('Products report error:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating products report',
      error: error.message
    });
  }
};

// Get categories report
const getCategoriesReport = async (req, res) => {
  try {
    const categories = await Category.aggregate([
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: 'categoryId',
          as: 'products'
        }
      },
      {
        $addFields: {
          productCount: { $size: '$products' },
          totalStock: { $sum: '$products.stock' },
          totalValue: {
            $sum: {
              $map: {
                input: '$products',
                as: 'product',
                in: { $multiply: ['$$product.price', '$$product.stock'] }
              }
            }
          }
        }
      },
      {
        $project: {
          products: 0
        }
      },
      {
        $sort: { productCount: -1 }
      }
    ]);

    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    console.error('Categories report error:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating categories report',
      error: error.message
    });
  }
};

// Get stock report
const getStockReport = async (req, res) => {
  try {
    const { threshold = 10 } = req.query;

    const [
      outOfStock,
      lowStock,
      inStock
    ] = await Promise.all([
      Product.find({ stock: 0, isActive: true })
        .populate('categoryId', 'name')
        .sort({ name: 1 }),
      Product.find({ 
        stock: { $lte: parseInt(threshold), $gt: 0 }, 
        isActive: true 
      })
        .populate('categoryId', 'name')
        .sort({ stock: 1 }),
      Product.find({ 
        stock: { $gt: parseInt(threshold) }, 
        isActive: true 
      })
        .populate('categoryId', 'name')
        .sort({ stock: -1 })
    ]);

    res.json({
      success: true,
      data: {
        outOfStock: {
          count: outOfStock.length,
          products: outOfStock
        },
        lowStock: {
          count: lowStock.length,
          products: lowStock
        },
        inStock: {
          count: inStock.length,
          products: inStock.slice(0, 20) // Limit to first 20
        },
        summary: {
          totalProducts: outOfStock.length + lowStock.length + inStock.length,
          outOfStockPercentage: ((outOfStock.length / (outOfStock.length + lowStock.length + inStock.length)) * 100).toFixed(2),
          lowStockPercentage: ((lowStock.length / (outOfStock.length + lowStock.length + inStock.length)) * 100).toFixed(2)
        }
      }
    });
  } catch (error) {
    console.error('Stock report error:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating stock report',
      error: error.message
    });
  }
};

// Get sales analysis (simulated - since we don't have actual sales data)
const getSalesAnalysis = async (req, res) => {
  try {
    const { period = '30' } = req.query;
    const days = parseInt(period);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Simulate sales data based on product popularity (using stock levels as proxy)
    const products = await Product.find({ 
      isActive: true,
      createdAt: { $gte: startDate }
    })
      .populate('categoryId', 'name')
      .sort({ stock: 1 }); // Lower stock = more "sold"

    // Simulate sales by category
    const categoryAnalysis = await Product.aggregate([
      {
        $match: { isActive: true }
      },
      {
        $lookup: {
          from: 'categories',
          localField: 'categoryId',
          foreignField: '_id',
          as: 'category'
        }
      },
      {
        $unwind: '$category'
      },
      {
        $group: {
          _id: '$category._id',
          categoryName: { $first: '$category.name' },
          totalProducts: { $sum: 1 },
          averagePrice: { $avg: '$price' },
          totalInventoryValue: {
            $sum: { $multiply: ['$price', '$stock'] }
          }
        }
      },
      {
        $sort: { totalInventoryValue: -1 }
      }
    ]);

    res.json({
      success: true,
      data: {
        period: `${days} days`,
        topSellingProducts: products.slice(0, 10),
        categoryAnalysis,
        trends: {
          message: 'This is simulated data. Integrate with actual sales system for real analytics.',
          totalValue: products.reduce((sum, p) => sum + (p.price * p.stock), 0),
          averageProductValue: products.length > 0 ? 
            products.reduce((sum, p) => sum + p.price, 0) / products.length : 0
        }
      }
    });
  } catch (error) {
    console.error('Sales analysis error:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating sales analysis',
      error: error.message
    });
  }
};

module.exports = {
  getDashboardStats,
  getProductsReport,
  getCategoriesReport,
  getStockReport,
  getSalesAnalysis
};
