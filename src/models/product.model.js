const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
    minlength: [2, 'Product name must be at least 2 characters'],
    maxlength: [200, 'Product name cannot exceed 200 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price must be a positive number'],
    set: function(value) {
      return Math.round(value * 100) / 100; // Round to 2 decimal places
    }
  },
  image: {
    type: String,
    validate: {
      validator: function(url) {
        if (!url) return true; // Allow null/empty
        return /^https?:\/\/.+/.test(url);
      },
      message: 'Image must be a valid URL'
    }
  },
  categoryId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'Category is required']
  },
  sku: {
    type: String,
    unique: true,
    sparse: true, // Allows multiple null values
    trim: true,
    uppercase: true
  },
  stock: {
    type: Number,
    default: 0,
    min: [0, 'Stock cannot be negative']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  weight: {
    type: Number,
    min: [0, 'Weight cannot be negative'],
    set: function(value) {
      return value ? Math.round(value * 100) / 100 : value; // Round to 2 decimal places
    }
  },
  dimensions: {
    length: { type: Number, min: 0 },
    width: { type: Number, min: 0 },
    height: { type: Number, min: 0 },
    unit: { type: String, enum: ['cm', 'inch'], default: 'cm' }
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }]
}, {
  timestamps: true,
  toJSON: {
    transform: function(doc, ret) {
      delete ret.__v;
      return ret;
    },
    virtuals: true
  }
});

// Indexes
productSchema.index({ name: 'text', description: 'text' }); // Text search
productSchema.index({ categoryId: 1 });
productSchema.index({ price: 1 });
productSchema.index({ sku: 1 }, { unique: true, sparse: true });
productSchema.index({ isActive: 1, createdAt: -1 });
productSchema.index({ tags: 1 });

// Virtual for formatted price
productSchema.virtual('priceFormatted').get(function() {
  return `$${parseFloat(this.price).toFixed(2)}`;
});

// Instance method to check if in stock
productSchema.methods.isInStock = function() {
  return this.stock > 0;
};

// Instance method to get formatted price
productSchema.methods.getPriceFormatted = function() {
  return `$${parseFloat(this.price).toFixed(2)}`;
};

// Static method to find by category
productSchema.statics.findByCategory = function(categoryId) {
  return this.find({ categoryId, isActive: true }).populate('categoryId');
};

// Static method for search with filters
productSchema.statics.searchProducts = function(options = {}) {
  const {
    search,
    categoryId,
    minPrice,
    maxPrice,
    inStock,
    tags,
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
    sortOrder = 'desc'
  } = options;

  const query = { isActive: true };

  // Text search
  if (search) {
    query.$text = { $search: search };
  }

  // Category filter
  if (categoryId) {
    query.categoryId = categoryId;
  }

  // Price range filter
  if (minPrice !== undefined || maxPrice !== undefined) {
    query.price = {};
    if (minPrice !== undefined) query.price.$gte = minPrice;
    if (maxPrice !== undefined) query.price.$lte = maxPrice;
  }

  // Stock filter
  if (inStock === true) {
    query.stock = { $gt: 0 };
  }

  // Tags filter
  if (tags && tags.length > 0) {
    query.tags = { $in: tags };
  }

  const skip = (page - 1) * limit;
  const sort = {};
  sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

  return this.find(query)
    .populate('categoryId')
    .sort(sort)
    .skip(skip)
    .limit(limit);
};

// Pre-save hook to generate SKU if not provided
productSchema.pre('save', function(next) {
  if (!this.sku && this.name) {
    // Generate SKU from name and timestamp
    const namePrefix = this.name.substring(0, 3).toUpperCase().replace(/[^A-Z]/g, '');
    const timestamp = Date.now().toString().slice(-6);
    this.sku = `${namePrefix}${timestamp}`;
  }
  next();
});

const Product = mongoose.model('Product', productSchema);

module.exports = Product;
