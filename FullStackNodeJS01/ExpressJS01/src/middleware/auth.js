require('dotenv').config();
const jwt = require('jsonwebtoken');

const auth = (req, res, next) => {
    const whiteList = ["/v1/api/login", "/v1/api/register"];
    if (whiteList.includes(req.originalUrl)) return next();

    const token = req.headers?.authorization?.split(' ')?.[1];
    
    if (!token) {
        return res.status(401).json({ 
            EC: 1, 
            EM: "Chưa có token" 
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        req.userId = decoded.id;
        next();
    } catch (err) {
        return res.status(401).json({ 
            EC: 1, 
            EM: "Token không hợp lệ hoặc hết hạn" 
        });
    }
}

module.exports = auth;