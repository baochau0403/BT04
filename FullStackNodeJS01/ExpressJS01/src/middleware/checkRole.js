const checkAdmin = (req, res, next) => {
    if (!req.user.role || req.user.role !== "Admin") {
        return res.status(403).json({
            EC: 1,
            EM: "Bạn không có quyền truy cập. Chỉ Admin mới được phép.",
            currentRole: req.user.role || "User"
        });
    }
    
    next();
};

module.exports = { checkAdmin };