const mongoose = require('mongoose');

// Import Models
const User = require('./user.model');
const Category = require('./category.model');
const Product = require('./product.model');

// Models object for easy access
const models = {
  User,
  Category,
  Product
};

module.exports = models;
