const Product = require('../models/Product');

// Lấy sản phẩm theo category với phân trang
const getProductsByCategory = async (req, res) => {
    try {
        const { category } = req.params;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;

        const skip = (page - 1) * limit;

        const products = await Product.find({ category })
            .skip(skip)
            .limit(limit);

        const total = await Product.countDocuments({ category });

        return res.status(200).json({
            page,
            limit,
            total,
            products
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
};

module.exports = { getProductsByCategory };
