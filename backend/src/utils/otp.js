// Fungsi buat generate kode OTP 6 digit random
function generateOtp() {
  const otp = Math.floor(Math.random() * 900000) + 100000;

  return otp.toString();
}

// Fungsi buat hitung waktu expired OTP (10 menit dari sekarang)
function getOtpExpiry() {
  const now = new Date();

  const expiry = new Date(now.getTime() + 10 * 60000);

  return expiry;
}

module.exports = { generateOtp, getOtpExpiry };