const authorize = (roles = []) => {
    return (req, res, next) => {
        const userRole = req.user.role; 
        if (!roles.length || roles.includes(userRole)) {
            return next();
        }
        return res.status(403).json({ message: "Forbidden" });
    };
};
