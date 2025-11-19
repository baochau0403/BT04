const express = require('express');
const { getProductsByCategory } = require('../controllers/productController');

const router = express.Router();

// GET /v1/api/products/:category?page=1&limit=10
router.get('/products/:category', getProductsByCategory);

module.exports = router;
