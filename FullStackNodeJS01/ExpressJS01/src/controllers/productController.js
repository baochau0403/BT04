const Product = require('../models/product');
const Category = require('../models/category');
const fs = require('fs');
const path = require('path');

const getAllProducts = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      category,
      search,
      minPrice,
      maxPrice,
      inStock,
      sort = "newest"
    } = req.query;

    const filter = {};

    if (category && category !== "all") filter.category = category;

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } }
      ];
    }

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    if (inStock === "true") filter.stock = { $gt: 0 };

    const sortOptions = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      priceAsc: { price: 1 },
      priceDesc: { price: -1 },
      nameAsc: { name: 1 },
      nameDesc: { name: -1 }
    };

    const skip = (Number(page) - 1) * Number(limit);
    const products = await Product.find(filter)
      .sort(sortOptions[sort] || { createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await Product.countDocuments(filter);

    res.json({
      EC: 0,
      products,
      pagination: {
        currentPage: Number(page),
        totalPages: Math.ceil(total / Number(limit)),
        totalProducts: total
      }
    });
  } catch (err) {
    res.status(500).json({ EC: 1, EM: "Server error" });
  }
};

const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ EC: 1, EM: "Not found" });
    res.json({ EC: 0, product });
  } catch (err) {
    res.status(500).json({ EC: 1, EM: "Server error" });
  }
};

const createProduct = async (req, res) => {
  try {
    const { name, price, description, category, stock } = req.body;
    if (!name || !price || !category) return res.status(400).json({ EC: 1, EM: "Missing fields" });

    const image = req.file ? req.file.filename : null;
    const newProduct = await Product.create({
      name,
      price: Number(price),
      description,
      category,
      stock: Number(stock) || 0,
      image
    });

    res.status(201).json({ EC: 0, product: newProduct });
  } catch (err) {
    res.status(500).json({ EC: 1, EM: "Server error" });
  }
};

const updateProduct = async (req, res) => {
  try {
    const updates = { ...req.body };
    if (updates.price) updates.price = Number(updates.price);
    if (updates.stock) updates.stock = Number(updates.stock);

    const old = await Product.findById(req.params.id);
    if (!old) return res.status(404).json({ EC: 1, EM: "Not found" });

    if (req.file) {
      if (old.image) {
        const oldPath = path.join(__dirname, '..', 'public', 'images', 'products', old.image);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      updates.image = req.file.filename;
    }

    const product = await Product.findByIdAndUpdate(req.params.id, updates, { new: true });
    res.json({ EC: 0, product });
  } catch (err) {
    res.status(500).json({ EC: 1, EM: "Server error" });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ EC: 1, EM: "Not found" });

    if (product.image) {
      const imgPath = path.join(__dirname, '..', 'public', 'images', 'products', product.image);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
    }

    await Product.findByIdAndDelete(req.params.id);
    res.json({ EC: 0 });
  } catch (err) {
    res.status(500).json({ EC: 1, EM: "Server error" });
  }
};

const getAllCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    const result = await Promise.all(
      categories.map(async (cat) => {
        const count = await Product.countDocuments({ category: cat.name });
        return { _id: cat._id, name: cat.name, productCount: count };
      })
    );
    res.json({ EC: 0, categories: result });
  } catch (err) {
    res.status(500).json({ EC: 1, EM: "Server error" });
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getAllCategories
};