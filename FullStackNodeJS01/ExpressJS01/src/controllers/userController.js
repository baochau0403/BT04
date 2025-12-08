const User = require("../models/user");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const createUser = async (req, res) => {
    const { name, email, password, role } = req.body;
    
    if (!name || !email || !password) {
        return res.status(400).json({ 
            EC: 1, 
            EM: "Name, email and password are required" 
        });
    }
    
    try {
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ 
                EC: 1, 
                EM: "Email already exists" 
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            name,
            email,
            password: hashedPassword,
            role: role || "User"
        });

        return res.status(201).json({ 
            EC: 0, 
            EM: "User created successfully",
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role
            }
        });
    } catch (err) {
        return res.status(500).json({ 
            EC: 1, 
            EM: "Server error" 
        });
    }
};

const handleLogin = async (req, res) => {
    const { email, password } = req.body;
    
    if (!email || !password) {
        return res.status(400).json({ 
            EC: 1, 
            EM: "Email and password are required" 
        });
    }

    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ 
                EC: 1, 
                EM: "User not found" 
            });
        }

        const match = await bcrypt.compare(password, user.password);
        if (!match) {
            return res.status(401).json({ 
                EC: 1, 
                EM: "Wrong password" 
            });
        }

        const token = jwt.sign(
            { 
                id: user._id, 
                email: user.email,
                role: user.role || "User"
            }, 
            process.env.JWT_SECRET, 
            { expiresIn: "1d" }
        );

        return res.status(200).json({
            EC: 0,
            EM: "Login success",
            access_token: token,
            user: {
                id: user._id,
                email: user.email,
                name: user.name || "User",
                role: user.role || "User"
            }
        });
    } catch (error) {
        return res.status(500).json({ 
            EC: 1, 
            EM: "Server error" 
        });
    }
};

const getAccount = async (req, res) => {
    try {
        const userId = req.user.id; 
        
        const user = await User.findById(userId).select('-password'); 
        if (!user) {
            return res.status(404).json({ 
                EC: 1, 
                EM: "User not found" 
            });
        }

        return res.status(200).json({
            EC: 0,
            EM: "Get account success",
            user: {
                id: user._id,
                email: user.email,
                name: user.name || "User",
                role: user.role || "User"
            }
        });
    } catch (err) {
        return res.status(500).json({ 
            EC: 1, 
            EM: "Server error" 
        });
    }
};

const getAllUsers = async (req, res) => {
    try {
        const users = await User.find({}).select('-password');
        
        if (!users || users.length === 0) {
            return res.status(200).json({
                EC: 0,
                EM: "No users found",
                total: 0,
                users: []
            });
        }
        
        const formattedUsers = users.map(user => ({
            id: user._id.toString(),
            name: user.name || "Chưa có tên",
            email: user.email,
            role: user.role || "User",
            createdAt: user.createdAt
        }));
        
        return res.status(200).json({
            EC: 0,
            EM: "Get all users success",
            total: formattedUsers.length,
            users: formattedUsers
        });
        
    } catch (err) {
        return res.status(500).json({ 
            EC: 1, 
            EM: "Server error",
            error: err.message
        });
    }
};

module.exports = {
    createUser,
    handleLogin,
    getAccount,
    getAllUsers
};