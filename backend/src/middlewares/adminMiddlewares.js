function adminMiddleware(req, res, next) {
  if (req.user.role !== "ADMIN") {
    return res.status(403).json({ message: "Akses ditolak, khusus admin" });
  }
  next();
}

module.exports = adminMiddleware;