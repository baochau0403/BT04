const express = require('express');
const {
    getAllProducts,
    getProductsByCategory,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    getAllCategories,
    createCategory,
    uploadImage
} = require('../controllers/productController');
const auth = require('../middleware/auth');
const { checkAdmin } = require('../middleware/checkRole');
const upload = require('../middleware/upload');

const router = express.Router();

router.get('/products', getAllProducts);
router.get('/products/category/:category', getProductsByCategory);
router.get('/products/:id', getProductById);

router.get('/categories', getAllCategories);

router.post('/products', auth, checkAdmin, upload.single('image'), createProduct);
router.put('/products/:id', auth, checkAdmin, upload.single('image'), updateProduct);
router.delete('/products/:id', auth, checkAdmin, deleteProduct);

router.post('/categories', auth, checkAdmin, createCategory);

router.post('/upload', auth, checkAdmin, upload.single('image'), uploadImage);

module.exports = router;