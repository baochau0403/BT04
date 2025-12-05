require('dotenv').config();
const User = require('../models/user');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const saltRounds = 10;

const createUserService = async (name, email, password, role = "User") => {
    const exist = await User.findOne({ email });
    if (exist) return null;

    const hash = await bcrypt.hash(password, saltRounds);
    const newUser = await User.create({ name, email, password: hash, role });
    return newUser;
}

const loginService = async (email, password) => {
    const user = await User.findOne({ email });
    if (!user) return { EC: 1, EM: "Email/Password không hợp lệ" };

    const match = await bcrypt.compare(password, user.password);
    if (!match) return { EC: 1, EM: "Email/Password không hợp lệ" };

    const payload = { email: user.email, name: user.name, role: user.role };
    const access_token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });

    return { EC: 0, access_token, user: payload };
}

module.exports = { createUserService, loginService };
