const { z } = require("zod");
const jwt = require("jsonwebtoken");
const prisma = require("../config/prisma");

const ALLOWED_DOMAIN = "cinema.com";

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1, "Password wajib diisi"),
});

async function register(req, res) {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Input tidak valid", errors: parsed.error.flatten() });
    }

    const { name, email, password } = parsed.data;

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ message: "Email sudah terdaftar" });
    }

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password, 
        isVerified: true,
      },
    });

    return res.status(201).json({
      message: "Registrasi berhasil, silakan login",
      userId: user.id,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Terjadi kesalahan server" });
  }
}

const login = async (req, res) => {
  try {
    const { email, password } = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({ where: { email } });

    if (!user || user.password !== password) {
      return res.status(401).json({ message: "Email atau password salah" });
    }

    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      message: "Login berhasil",
      data: { id: user.id, email: user.email, role: user.role, token },
    });
  } catch (error) {
    if (error.name === "ZodError") {
      return res.status(400).json({ message: "Validasi gagal", errors: error.errors });
    }
    console.error(error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

async function getProfile(req, res) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      select: { id: true, name: true, email: true, phone: true, avatarUrl: true, role: true },
    });
    if (!user) return res.status(404).json({ message: "User tidak ditemukan" });
    return res.status(200).json(user);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Terjadi kesalahan server" });
  }
}

module.exports = { register, login, getProfile };