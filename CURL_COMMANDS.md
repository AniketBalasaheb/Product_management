# Product Management System - cURL Commands Reference

## Base URL: http://localhost:3000/api

## Authentication Routes

### Register User (POST /api/auth/register)
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "firstName": "John",
    "lastName": "Doe",
    "role": "user"
  }'
```

### Login User (POST /api/auth/login)
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

### Get Profile (GET /api/auth/profile) - Requires Auth
```bash
curl -X GET http://localhost:3000/api/auth/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Update Profile (PUT /api/auth/profile) - Requires Auth
```bash
curl -X PUT http://localhost:3000/api/auth/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Updated Name",
    "lastName": "Updated Last Name"
  }'
```

### Change Password (PUT /api/auth/change-password) - Requires Auth
```bash
curl -X PUT http://localhost:3000/api/auth/change-password \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "currentPassword": "oldpassword123",
    "newPassword": "newpassword123"
  }'
```

## User Management Routes

### Get All Users (GET /api/users) - Admin Only
```bash
curl -X GET "http://localhost:3000/api/users?page=1&limit=10&search=john&role=user&isActive=true" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Get User by ID (GET /api/users/:id) - Requires Auth
```bash
curl -X GET http://localhost:3000/api/users/USER_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Create User (POST /api/users) - Admin Only
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "newuser@example.com",
    "password": "password123",
    "firstName": "New",
    "lastName": "User",
    "role": "user"
  }'
```

### Update User (PUT /api/users/:id) - Requires Auth
```bash
curl -X PUT http://localhost:3000/api/users/USER_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Updated",
    "lastName": "Name",
    "role": "admin",
    "isActive": true
  }'
```

### Delete User (DELETE /api/users/:id) - Admin Only
```bash
curl -X DELETE http://localhost:3000/api/users/USER_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Toggle User Status (PATCH /api/users/:id/toggle-status) - Admin Only
```bash
curl -X PATCH http://localhost:3000/api/users/USER_ID/toggle-status \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Category Management Routes

### Get Active Categories (GET /api/categories/active) - Public
```bash
curl -X GET http://localhost:3000/api/categories/active
```

### Get All Categories (GET /api/categories) - Requires Auth
```bash
curl -X GET "http://localhost:3000/api/categories?page=1&limit=10&search=electronics" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Get Category by ID (GET /api/categories/:id) - Requires Auth
```bash
curl -X GET http://localhost:3000/api/categories/CATEGORY_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Create Category (POST /api/categories) - Admin Only
```bash
curl -X POST http://localhost:3000/api/categories \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Electronics",
    "description": "Electronic devices and accessories",
    "isActive": true
  }'
```

### Update Category (PUT /api/categories/:id) - Admin Only
```bash
curl -X PUT http://localhost:3000/api/categories/CATEGORY_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Updated Electronics",
    "description": "Updated description",
    "isActive": true
  }'
```

### Delete Category (DELETE /api/categories/:id) - Admin Only
```bash
curl -X DELETE http://localhost:3000/api/categories/CATEGORY_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Toggle Category Status (PATCH /api/categories/:id/toggle-status) - Admin Only
```bash
curl -X PATCH http://localhost:3000/api/categories/CATEGORY_ID/toggle-status \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Product Management Routes

### Search Products (GET /api/products/search) - Public
```bash
curl -X GET "http://localhost:3000/api/products/search?q=laptop&category=electronics&minPrice=100&maxPrice=2000&page=1&limit=10"
```

### Get All Products (GET /api/products) - Public
```bash
curl -X GET "http://localhost:3000/api/products?page=1&limit=10&category=CATEGORY_ID&minPrice=50&maxPrice=500"
```

### Get Products by Category (GET /api/products/category/:categoryId) - Public
```bash
curl -X GET "http://localhost:3000/api/products/category/CATEGORY_ID?page=1&limit=10"
```

### Get Product by ID (GET /api/products/:id) - Public
```bash
curl -X GET http://localhost:3000/api/products/PRODUCT_ID
```

### Create Product (POST /api/products) - Admin Only
```bash
curl -X POST http://localhost:3000/api/products \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Gaming Laptop",
    "description": "High-performance gaming laptop",
    "price": 1299.99,
    "image": "https://example.com/laptop.jpg",
    "categoryId": "CATEGORY_ID",
    "sku": "LAP001",
    "stock": 50,
    "weight": 2.5,
    "dimensions": {
      "length": 35.5,
      "width": 25.0,
      "height": 2.5,
      "unit": "cm"
    },
    "tags": ["gaming", "laptop", "electronics"],
    "isActive": true
  }'
```

### Update Product (PUT /api/products/:id) - Admin Only
```bash
curl -X PUT http://localhost:3000/api/products/PRODUCT_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Updated Gaming Laptop",
    "description": "Updated description",
    "price": 1199.99,
    "stock": 45
  }'
```

### Delete Product (DELETE /api/products/:id) - Admin Only
```bash
curl -X DELETE http://localhost:3000/api/products/PRODUCT_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Toggle Product Status (PATCH /api/products/:id/toggle-status) - Admin Only
```bash
curl -X PATCH http://localhost:3000/api/products/PRODUCT_ID/toggle-status \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Upload Routes

### Get CSV Template (GET /api/upload/template) - Admin Only
```bash
curl -X GET http://localhost:3000/api/upload/template \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  --output product-template.csv
```

### Bulk Upload Products (POST /api/upload/products) - Admin Only
```bash
curl -X POST http://localhost:3000/api/upload/products \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "file=@products.csv"
```

## Report Routes

### Dashboard Statistics (GET /api/reports/dashboard) - Requires Auth
```bash
curl -X GET http://localhost:3000/api/reports/dashboard \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Products Report (GET /api/reports/products) - Requires Auth
```bash
curl -X GET "http://localhost:3000/api/reports/products?format=json&category=CATEGORY_ID&startDate=2023-01-01&endDate=2023-12-31" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Categories Report (GET /api/reports/categories) - Requires Auth
```bash
curl -X GET "http://localhost:3000/api/reports/categories?format=excel" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  --output categories-report.xlsx
```

### Stock Report (GET /api/reports/stock) - Requires Auth
```bash
curl -X GET "http://localhost:3000/api/reports/stock?lowStock=10&format=csv" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  --output stock-report.csv
```

### Sales Analysis (GET /api/reports/sales) - Admin Only
```bash
curl -X GET "http://localhost:3000/api/reports/sales?period=month&year=2023" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Health Check

### Health Check (GET /api/health) - Public
```bash
curl -X GET http://localhost:3000/api/health
```

## Notes:
- Replace YOUR_JWT_TOKEN with actual token from login response
- Replace USER_ID, CATEGORY_ID, PRODUCT_ID with actual IDs
- Admin routes require user to have admin role
- All POST/PUT requests with JSON data require Content-Type: application/json header
- File uploads use multipart/form-data automatically with -F flag
