const express = require("express");
const router = express.Router();
const pool = require("./db");
const { autentikasi } = require("./middleware");

const isAdmin = (user) => ["admin", "super_admin"].includes(user?.role);

// Pengunjung boleh tanpa token. Kalau ada token, periksa seperti biasa.
const loginOpsional = (req, res, next) =>
  req.headers.authorization ? autentikasi(req, res, next) : next();

// Simpan hasil simulasi (pengunjung dan penguji)
router.post("/", loginOpsional, async (req, res) => {
  const user = req.user;
  if (isAdmin(user)) {
    return res.json({ message: "Uji coba admin tidak dicatat." });
  }

  const { modul, jenis, a, n, pc, satuan, hasil } = req.body;
  if (!modul || !jenis || ![a, n, pc, hasil].every(Number.isFinite)) {
    return res.status(400).json({ message: "Data simulasi tidak lengkap." });
  }

  try {
    await pool.query("INSERT INTO riwayat_simulasi SET ?", [{
      user_id: user?.id ?? null,
      nama: user?.nama ?? null,
      email: user?.email ?? null,
      role: user?.role ?? null,
      modul, jenis, a, n, pc,
      satuan: satuan || "Bar",
      hasil,
    }]);
    res.status(201).json({ message: "Hasil simulasi disimpan." });
  } catch (error) {
    console.error("Gagal menyimpan riwayat:", error.message);
    res.status(500).json({ message: "Gagal menyimpan riwayat." });
  }
});

// Semua riwayat, khusus admin dan super admin
router.get("/", autentikasi, async (req, res) => {
  if (!isAdmin(req.user)) {
    return res.status(403).json({ message: "Khusus admin." });
  }

  try {
    const [rows] = await pool.query(
      "SELECT * FROM riwayat_simulasi ORDER BY waktu DESC, id DESC"
    );
    res.json(rows);
  } catch (error) {
    console.error("Gagal mengambil riwayat:", error.message);
    res.status(500).json({ message: "Gagal mengambil riwayat." });
  }
});

// Riwayat milik akun penguji yang sedang login
router.get("/saya", autentikasi, async (req, res) => {
  if (req.user.role !== "pengguna") {
    return res.status(403).json({ message: "Khusus penguji." });
  }

  try {
    const [rows] = await pool.execute(
      "SELECT * FROM riwayat_simulasi WHERE user_id = ? ORDER BY waktu DESC, id DESC",
      [req.user.id]
    );
    res.json(rows);
  } catch (error) {
    console.error("Gagal mengambil riwayat penguji:", error.message);
    res.status(500).json({ message: "Gagal mengambil riwayat." });
  }
});

module.exports = router;