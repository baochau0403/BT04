const express = require('express');
const { createUser, handleLogin, getAccount, getAllUsers } = require('../controllers/userController');
const auth = require('../middleware/auth');
const { checkAdmin } = require('../middleware/checkRole');
const delay = require('../middleware/delay');
const routerAPI = express.Router();

routerAPI.get("/", (req, res) => res.status(200).json("Hello world API"));
routerAPI.post('/register', createUser);
routerAPI.post('/login', handleLogin);
routerAPI.get('/account', auth, delay, getAccount);
routerAPI.get('/user', auth, checkAdmin, getAllUsers);

module.exports = routerAPI;
