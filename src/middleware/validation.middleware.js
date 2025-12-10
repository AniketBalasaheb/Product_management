const Joi = require('joi');

const validateRequest = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Validation Error',
        details: error.details.map(detail => detail.message)
      });
    }
    next();
  };
};

// User Validation Schemas
const userSchemas = {
  register: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    firstName: Joi.string().min(2).max(50).optional(),
    lastName: Joi.string().min(2).max(50).optional(),
    role: Joi.string().valid('admin', 'user').optional()
  }),

  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  }),

  update: Joi.object({
    email: Joi.string().email().optional(),
    firstName: Joi.string().min(2).max(50).optional(),
    lastName: Joi.string().min(2).max(50).optional(),
    role: Joi.string().valid('admin', 'user').optional(),
    isActive: Joi.boolean().optional()
  }),

  changePassword: Joi.object({
    currentPassword: Joi.string().required(),
    newPassword: Joi.string().min(6).required()
  })
};

// Category Validation Schemas
const categorySchemas = {
  create: Joi.object({
    name: Joi.string().min(2).max(100).required(),
    description: Joi.string().optional(),
    sortOrder: Joi.number().integer().optional(),
    isActive: Joi.boolean().optional()
  }),

  update: Joi.object({
    name: Joi.string().min(2).max(100).optional(),
    description: Joi.string().optional(),
    sortOrder: Joi.number().integer().optional(),
    isActive: Joi.boolean().optional()
  })
};

// Product Validation Schemas
const productSchemas = {
  create: Joi.object({
    name: Joi.string().min(2).max(200).required(),
    description: Joi.string().optional(),
    price: Joi.number().min(0).required(),
    categoryId: Joi.string().uuid().required(),
    image: Joi.string().uri().optional(),
    sku: Joi.string().optional(),
    stock: Joi.number().integer().min(0).optional(),
    weight: Joi.number().min(0).optional(),
    dimensions: Joi.object().optional(),
    tags: Joi.array().items(Joi.string()).optional(),
    isActive: Joi.boolean().optional()
  }),

  update: Joi.object({
    name: Joi.string().min(2).max(200).optional(),
    description: Joi.string().optional(),
    price: Joi.number().min(0).optional(),
    categoryId: Joi.string().uuid().optional(),
    image: Joi.string().uri().optional(),
    sku: Joi.string().optional(),
    stock: Joi.number().integer().min(0).optional(),
    weight: Joi.number().min(0).optional(),
    dimensions: Joi.object().optional(),
    tags: Joi.array().items(Joi.string()).optional(),
    isActive: Joi.boolean().optional()
  }),

  bulkUpload: Joi.object({
    products: Joi.array().items(
      Joi.object({
        name: Joi.string().min(2).max(200).required(),
        description: Joi.string().optional(),
        price: Joi.number().min(0).required(),
        categoryId: Joi.string().uuid().required(),
        image: Joi.string().uri().optional(),
        sku: Joi.string().optional(),
        stock: Joi.number().integer().min(0).optional(),
        weight: Joi.number().min(0).optional(),
        tags: Joi.array().items(Joi.string()).optional()
      })
    ).required()
  })
};

module.exports = {
  validateRequest,
  userSchemas,
  categorySchemas,
  productSchemas
};
