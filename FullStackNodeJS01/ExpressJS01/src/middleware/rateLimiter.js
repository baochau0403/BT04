const rateLimit = require("express-rate-limit");

const apiLimiter = rateLimit({
    windowMs: 1 * 60 * 1000,
    max: 20,   
    message: { message: "Too many requests, try again later!" }
});

module.exports = apiLimiter;
