const express = require("express");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const nodemailer = require("nodemailer");
const pool = require("./db");

const router = express.Router();

const MASA_BERLAKU_MENIT = 30;
const JEDA_KIRIM_DETIK = 60;

// Pesan selalu sama, supaya orang tidak bisa menebak email mana yang terdaftar.
const PESAN_UMUM =
  "Jika email terdaftar, tautan reset password sudah dikirim. Periksa kotak masuk atau folder spam.";

const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

const escapeHtml = (teks) =>
  String(teks).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[c]);

async function kirimEmailReset(tujuan, nama, tautan, bahasa) {
  const en = bahasa === "en";
  // MAIL_MODE=smtp  -> kirim email sungguhan lewat Gmail
  // selain itu      -> mode dev: tautan dicetak di terminal backend
  if (process.env.MAIL_MODE !== "smtp") {
    console.log(`\n[MODE DEV] Tautan reset password untuk ${tujuan}:\n${tautan}\n`);
    return;
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  await transporter.sendMail({
    from: `"V-LabVerse" <${process.env.SMTP_USER}>`,
    to: tujuan,
    subject: en ? "Reset your V-LabVerse password" : "Reset Password V-LabVerse",
    text:
      `${en ? "Hello" : "Halo"} ${nama},\n\n` +
      (en ? "We received a password reset request for your V-LabVerse account.\n" : "Kami menerima permintaan reset password untuk akun V-LabVerse Anda.\n") +
      (en ? `Open this link (valid for ${MASA_BERLAKU_MENIT} minutes):` : `Buka tautan berikut (berlaku ${MASA_BERLAKU_MENIT} menit):`) +
      `\n${tautan}\n\n` +
      (en ? "If you did not request this, ignore this email. Your password will not change." : "Jika Anda tidak merasa meminta ini, abaikan email ini. Password Anda tidak akan berubah."),
    html: `
      <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;color:#334155">
        <h2 style="color:#172554">V-LabVerse</h2>
        <p>${en ? "Hello" : "Halo"} <strong>${escapeHtml(nama)}</strong>,</p>
        <p>${en
          ? `We received a password reset request for your account. Click the button below to create a new password (valid for ${MASA_BERLAKU_MENIT} minutes).`
          : `Kami menerima permintaan reset password untuk akun V-LabVerse Anda. Klik tombol di bawah untuk membuat password baru (berlaku ${MASA_BERLAKU_MENIT} menit).`}</p>
        <p style="margin:28px 0">
          <a href="${tautan}"
             style="background:#f97316;color:#fff;padding:12px 24px;border-radius:999px;text-decoration:none;font-weight:bold">
            Reset Password
          </a>
        </p>
        <p style="font-size:13px;color:#64748b">${en ? "If the button does not work, copy this link into your browser:" : "Jika tombol tidak berfungsi, salin tautan ini ke browser:"}<br>${tautan}</p>
        <p style="font-size:13px;color:#64748b">${en ? "If you did not request this, ignore this email. Your password will not change." : "Jika Anda tidak merasa meminta ini, abaikan email ini. Password Anda tidak akan berubah."}</p>
      </div>`,
  });
}

// MINTA TAUTAN RESET
router.post("/lupa-password", async (req, res) => {
  try {
    const { email, bahasa } = req.body;

    if (typeof email !== "string" || !email.trim()) {
      return res.status(400).json({ message: "Email wajib diisi." });
    }

    const emailBersih = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailBersih)) {
      return res.status(400).json({ message: "Format email tidak valid." });
    }

    const [users] = await pool.execute(
      "SELECT id, nama, email FROM users WHERE email = ? AND status = 'aktif'",
      [emailBersih]
    );

    // Email tidak terdaftar / akun nonaktif: tetap balas sama.
    if (users.length === 0) {
      return res.json({ message: PESAN_UMUM });
    }

    const user = users[0];

    // Batasi: satu permintaan per akun setiap JEDA_KIRIM_DETIK detik.
    const [terakhir] = await pool.execute(
      `SELECT id FROM password_reset
       WHERE user_id = ? AND created_at > (NOW() - INTERVAL ${JEDA_KIRIM_DETIK} SECOND)`,
      [user.id]
    );

    if (terakhir.length > 0) {
      return res.json({ message: PESAN_UMUM });
    }

    // Hanya satu token aktif per akun.
    await pool.execute(
      "DELETE FROM password_reset WHERE user_id = ? AND used_at IS NULL",
      [user.id]
    );

    const token = crypto.randomBytes(32).toString("hex");

    await pool.execute(
      `INSERT INTO password_reset (user_id, token_hash, expires_at)
       VALUES (?, ?, NOW() + INTERVAL ${MASA_BERLAKU_MENIT} MINUTE)`,
      [user.id, hashToken(token)]
    );

    const baseUrl = process.env.APP_URL || "http://localhost:5173";
    const tautan = `${baseUrl}/reset-password?token=${token}`;

    try {
      await kirimEmailReset(user.email, user.nama, tautan, bahasa);
    } catch (error) {
      // Gagal kirim dicatat di server, tapi respons ke pengguna tetap sama.
      console.error("Gagal mengirim email reset:", error.message);
    }

    return res.json({ message: PESAN_UMUM });
  } catch (error) {
    console.error("Lupa password gagal:", error);
    return res.status(500).json({ message: "Terjadi kesalahan pada server." });
  }
});

// CEK TOKEN (dipakai halaman reset untuk memastikan tautan masih berlaku)
router.get("/reset-password/cek", async (req, res) => {
  try {
    const token = typeof req.query.token === "string" ? req.query.token : "";

    if (!token) {
      return res.status(400).json({ valid: false });
    }

    const [rows] = await pool.execute(
      `SELECT id FROM password_reset
       WHERE token_hash = ? AND used_at IS NULL AND expires_at > NOW()`,
      [hashToken(token)]
    );

    return res.json({ valid: rows.length > 0 });
  } catch (error) {
    console.error("Cek token gagal:", error);
    return res.status(500).json({ valid: false });
  }
});

// SET PASSWORD BARU
router.post("/reset-password", async (req, res) => {
  const { token, password, konfirmasi } = req.body;

  if (
    typeof token !== "string" ||
    typeof password !== "string" ||
    typeof konfirmasi !== "string" ||
    !token ||
    !password
  ) {
    return res.status(400).json({ message: "Data tidak lengkap." });
  }

  if (password.length < 8) {
    return res.status(400).json({ message: "Password minimal 8 karakter." });
  }

  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return res.status(400).json({
      message: "Password harus mengandung kombinasi huruf dan angka.",
    });
  }

  if (password !== konfirmasi) {
    return res.status(400).json({ message: "Konfirmasi password tidak sama." });
  }

  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    const [rows] = await conn.execute(
      `SELECT id, user_id FROM password_reset
       WHERE token_hash = ? AND used_at IS NULL AND expires_at > NOW()
       FOR UPDATE`,
      [hashToken(token)]
    );

    if (rows.length === 0) {
      await conn.rollback();
      return res.status(400).json({
        message: "Tautan tidak valid atau sudah kedaluwarsa. Silakan minta tautan baru.",
      });
    }

    const { user_id: userId } = rows[0];
    const hash = await bcrypt.hash(password, 12);

    await conn.execute("UPDATE users SET password = ? WHERE id = ?", [hash, userId]);
    await conn.execute(
      "UPDATE password_reset SET used_at = NOW() WHERE user_id = ? AND used_at IS NULL",
      [userId]
    );

    await conn.commit();

    return res.json({ message: "Password berhasil diubah. Silakan login." });
  } catch (error) {
    await conn.rollback();
    console.error("Reset password gagal:", error);
    return res.status(500).json({ message: "Terjadi kesalahan pada server." });
  } finally {
    conn.release();
  }
});

module.exports = router;