const validator = require("validator");

// Hapus semua tag HTML/script dari input string
function sanitizeInput(str) {
  if (typeof str !== "string") return str;
  return validator.escape(str.trim()); // escape < > & ' " jadi entity HTML
}

module.exports = { sanitizeInput };