const express = require("express");
const router = express.Router();
const { register, login, getProfile } = require("../controllers/authController");
const { loginLimiter } = require("../middlewares/limitMiddleware");
const authMiddleware = require("../middlewares/authMiddleware"); // ⬅️ tambahin ini (sesuaikan nama file middleware lo)

router.post("/register", register);
router.post("/login", loginLimiter, login);
router.get("/me", authMiddleware, getProfile); // ⬅️ tambahin ini

// skenario 17: method selain POST harus ditolak eksplisit
router.all("/login", (req, res) => {
  return res.status(405).json({ message: "Method tidak diizinkan" });
});
router.all("/register", (req, res) => {
  return res.status(405).json({ message: "Method tidak diizinkan" });
});

module.exports = router;