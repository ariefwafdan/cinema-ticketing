const rateLimit = require("express-rate-limit");

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 menit
  max: 10, // maksimal 10 percobaan per IP dalam window itu
  message: { message: "Terlalu banyak percobaan login, coba lagi nanti" },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = { loginLimiter };