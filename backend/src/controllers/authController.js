const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { z } = require("zod");
const prisma = require("../config/prisma");
const { sanitizeInput } = require("../utils/sanitize");

// ===== VALIDASI SCHEMA =====

const registerSchema = z
  .object({
    name: z
      .string({ required_error: "Nama wajib diisi" })
      .trim()
      .min(2, "Nama minimal 2 karakter")           // skenario 10
      .max(50, "Nama maksimal 50 karakter"),        // skenario 11
    email: z
      .string({ required_error: "Email wajib diisi" })
      .trim()
      .email("Format email tidak valid")            // skenario 5, 12
      .refine((val) => /^[a-zA-Z0-9._-]+@cinema\.com$/.test(val), {
        message: "Email harus menggunakan domain @cinema.com",
      }),
    password: z
      .string({ required_error: "Password wajib diisi" })
      .min(6, "Password minimal 6 karakter")         // skenario 7
      .refine((val) => val.trim().length > 0, {       // skenario 9
        message: "Password tidak boleh hanya berisi spasi",
      }),
    confirmPassword: z.string({ required_error: "Konfirmasi password wajib diisi" }),
  })
  .refine((data) => data.password === data.confirmPassword, {  // skenario 8
    message: "Password dan konfirmasi password tidak sama",
    path: ["confirmPassword"],
  });

// ===== REGISTER =====

async function register(req, res) {
  try {
    // skenario 16: body kosong/gak lengkap otomatis kena di sini juga
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      // skenario 1-4, 5, 7, 8, 9, 10, 11, 17 semua ketangkep validasi Zod di atas
      return res.status(400).json({
        message: "Input tidak valid",
        errors: parsed.error.flatten().fieldErrors,
      });
    }

    // skenario 13: sanitasi input sebelum disimpan (walau Zod udah validasi format)
    const name = sanitizeInput(parsed.data.name);
    const email = parsed.data.email.toLowerCase().trim();
    const { password } = parsed.data;

    // skenario 6: email sudah terdaftar
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ message: "Email sudah digunakan" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        isVerified: true,
      },
    });

    return res.status(201).json({
      message: "Registrasi berhasil, silakan login",
      userId: user.id,
    });
  } catch (error) {
    console.error(error);
    // skenario 15: server/database gagal menyimpan data
    return res.status(500).json({ message: "Registrasi gagal, terjadi kesalahan server" });
  }
}

const loginSchema = z.object({
  email: z
    .string({ required_error: "Email wajib diisi" })  // skenario 1
    .trim()
    .email("Format email tidak valid"),                 // skenario 4
  password: z
    .string({ required_error: "Password wajib diisi" })  // skenario 2
    .refine((val) => val.trim().length > 0, {              // skenario 9
      message: "Password tidak boleh hanya berisi spasi",
    }),
});

const MAX_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000; // 15 menit

async function login(req, res) {
  try {
    // skenario 3, 16: email & password kosong/body gak lengkap
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: "Validasi gagal",
        errors: parsed.error.flatten().fieldErrors,
      });
    }

    const email = parsed.data.email.toLowerCase().trim();
    const { password } = parsed.data;

    // skenario 4 (domain check), 5: email tidak terdaftar
    if (!email.endsWith("@cinema.com")) {
      return res.status(401).json({ message: "Email atau password salah" });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      // skenario 5: jangan bocorin "email gak ada", biar gak bisa dipakai enumerate akun
      return res.status(401).json({ message: "Email atau password salah" });
    }

    // skenario 11: akun dinonaktifkan/diblokir
    if (!user.isActive) {
      return res.status(403).json({ message: "Akun Anda telah dinonaktifkan" });
    }

    // skenario 12: cek apakah akun lagi terkunci
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      const remainingMin = Math.ceil((user.lockedUntil - new Date()) / 60000);
      return res.status(423).json({
        message: `Akun terkunci sementara. Coba lagi dalam ${remainingMin} menit`,
      });
    }

    // skenario 6, 7: password salah
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      const attempts = user.failedLoginAttempts + 1;
      const shouldLock = attempts >= MAX_ATTEMPTS;

      await prisma.user.update({
        where: { id: user.id },
        data: {
          failedLoginAttempts: attempts,
          lockedUntil: shouldLock ? new Date(Date.now() + LOCK_DURATION_MS) : null,
        },
      });

      if (shouldLock) {
        return res.status(423).json({
          message: "Terlalu banyak percobaan gagal. Akun dikunci sementara selama 15 menit",
        });
      }

      return res.status(401).json({ message: "Email atau password salah" });
    }

    // Login sukses -> reset counter percobaan gagal
    await prisma.user.update({
      where: { id: user.id },
      data: { failedLoginAttempts: 0, lockedUntil: null },
    });

    // skenario 13: pembuatan token gagal (dibungkus try-catch terpisah biar jelas errornya)
    let token;
    try {
      token = jwt.sign(
        { userId: user.id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
      );
    } catch (jwtError) {
      console.error("Gagal generate token:", jwtError);
      return res.status(500).json({ message: "Gagal membuat sesi login" });
    }

    return res.status(200).json({
      message: "Login berhasil",
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        token,
      },
    });
  } catch (error) {
    console.error(error);
    // skenario 14: database tidak dapat diakses
    return res.status(500).json({ message: "Terjadi kesalahan server" });
  }
}

async function getProfile(req, res) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatarUrl: true,
      },
    });

    if (!user) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }

    return res.status(200).json(user);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Terjadi kesalahan server" });
  }
}

module.exports = { register, login, getProfile };
