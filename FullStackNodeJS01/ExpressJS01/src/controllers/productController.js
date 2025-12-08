const Product = require("../models/product");
const Category = require("../models/category");
const fs = require('fs');
const path = require('path');

const getAllProducts = async (req, res) => {
    try {
        const { page = 1, limit = 10, category, search } = req.query;
        
        const filter = {};
        if (category) {
            filter.category = category;
        }
        if (search) {
            filter.name = { $regex: search, $options: 'i' };
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);
        
        const products = await Product.find(filter)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));
        
        const total = await Product.countDocuments(filter);
        
        return res.status(200).json({
            EC: 0,
            EM: "Get products success",
            products: products,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(total / parseInt(limit)),
                totalProducts: total,
                limit: parseInt(limit),
                hasMore: skip + products.length < total
            }
        });
    } catch (err) {
        return res.status(500).json({ 
            EC: 1, 
            EM: "Server error",
            error: err.message
        });
    }
};

const getProductsByCategory = async (req, res) => {
    try {
        const { category } = req.params;
        const { page = 1, limit = 10 } = req.query;
        
        const skip = (parseInt(page) - 1) * parseInt(limit);
        
        const products = await Product.find({ category })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));
        
        const total = await Product.countDocuments({ category });
        
        return res.status(200).json({
            EC: 0,
            EM: "Get products by category success",
            category: category,
            products: products,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(total / parseInt(limit)),
                totalProducts: total,
                limit: parseInt(limit),
                hasMore: skip + products.length < total
            }
        });
    } catch (err) {
        return res.status(500).json({ 
            EC: 1, 
            EM: "Server error",
            error: err.message
        });
    }
};

const getProductById = async (req, res) => {
    try {
        const { id } = req.params;
        
        const product = await Product.findById(id);
        
        if (!product) {
            return res.status(404).json({
                EC: 1,
                EM: "Product not found"
            });
        }
        
        return res.status(200).json({
            EC: 0,
            EM: "Get product success",
            product: product
        });
    } catch (err) {
        return res.status(500).json({ 
            EC: 1, 
            EM: "Server error",
            error: err.message
        });
    }
};

const createProduct = async (req, res) => {
    try {
        const { name, price, description, category, stock } = req.body;
        
        if (!name || !price || !category) {
            return res.status(400).json({
                EC: 1,
                EM: "Name, price and category are required"
            });
        }
        
        const image = req.file ? `/uploads/products/${req.file.filename}` : '';
        
        const newProduct = await Product.create({
            name,
            price: parseFloat(price),
            description,
            category,
            image,
            stock: parseInt(stock) || 0
        });
        
        return res.status(201).json({
            EC: 0,
            EM: "Product created successfully",
            product: newProduct
        });
    } catch (err) {
        return res.status(500).json({ 
            EC: 1, 
            EM: "Server error",
            error: err.message
        });
    }
};

const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = { ...req.body };
        
        if (updateData.price) {
            updateData.price = parseFloat(updateData.price);
        }
        if (updateData.stock) {
            updateData.stock = parseInt(updateData.stock);
        }
        
        const oldProduct = await Product.findById(id);
        if (!oldProduct) {
            return res.status(404).json({
                EC: 1,
                EM: "Product not found"
            });
        }
        
        if (req.file) {
            updateData.image = `/uploads/products/${req.file.filename}`;
            
            if (oldProduct.image) {
                const oldImagePath = path.join(__dirname, '..', 'public', oldProduct.image);
                if (fs.existsSync(oldImagePath)) {
                    fs.unlinkSync(oldImagePath);
                }
            }
        }
        
        const product = await Product.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        );
        
        return res.status(200).json({
            EC: 0,
            EM: "Product updated successfully",
            product: product
        });
    } catch (err) {
        return res.status(500).json({ 
            EC: 1, 
            EM: "Server error",
            error: err.message
        });
    }
};

const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;
        
        const product = await Product.findById(id);
        
        if (!product) {
            return res.status(404).json({
                EC: 1,
                EM: "Product not found"
            });
        }
        
        if (product.image) {
            const imagePath = path.join(__dirname, '..', 'public', product.image);
            if (fs.existsSync(imagePath)) {
                fs.unlinkSync(imagePath);
            }
        }
        
        await Product.findByIdAndDelete(id);
        
        return res.status(200).json({
            EC: 0,
            EM: "Product deleted successfully"
        });
    } catch (err) {
        return res.status(500).json({ 
            EC: 1, 
            EM: "Server error",
            error: err.message
        });
    }
};

const getAllCategories = async (req, res) => {
    try {
        const categories = await Category.find({}).sort({ name: 1 });
        
        const categoriesWithCount = await Promise.all(
            categories.map(async (cat) => {
                const count = await Product.countDocuments({ category: cat.name });
                return {
                    _id: cat._id,
                    name: cat.name,
                    description: cat.description,
                    productCount: count
                };
            })
        );
        
        return res.status(200).json({
            EC: 0,
            EM: "Get categories success",
            categories: categoriesWithCount
        });
    } catch (err) {
        return res.status(500).json({ 
            EC: 1, 
            EM: "Server error",
            error: err.message
        });
    }
};

const createCategory = async (req, res) => {
    try {
        const { name, description } = req.body;
        
        if (!name) {
            return res.status(400).json({
                EC: 1,
                EM: "Category name is required"
            });
        }
        
        const existingCategory = await Category.findOne({ name });
        if (existingCategory) {
            return res.status(400).json({
                EC: 1,
                EM: "Category already exists"
            });
        }
        
        const newCategory = await Category.create({ name, description });
        
        return res.status(201).json({
            EC: 0,
            EM: "Category created successfully",
            category: newCategory
        });
    } catch (err) {
        return res.status(500).json({ 
            EC: 1, 
            EM: "Server error",
            error: err.message
        });
    }
};

const uploadImage = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                EC: 1,
                EM: "No file uploaded"
            });
        }
        
        return res.status(200).json({
            EC: 0,
            EM: "Upload success",
            filename: req.file.filename,
            url: `/uploads/products/${req.file.filename}`
        });
    } catch (err) {
        return res.status(500).json({
            EC: 1,
            EM: "Upload failed",
            error: err.message
        });
    }
};

module.exports = {
    getAllProducts,
    getProductsByCategory,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    getAllCategories,
    createCategory,
    uploadImage
};