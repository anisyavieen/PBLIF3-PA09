const express = require("express");
const router = express.Router();
const pool = require("./db");
const { autentikasi, khususAdmin } = require("./middleware");

const NAMA_MODUL = "laju bakar";

// Publik: halaman uji coba perlu membaca parameter
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT data_json, updated_at FROM propelan_parameter WHERE id = 1"
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Data parameter belum ada." });
    }

    let data = rows[0].data_json;
    if (typeof data === "string") data = JSON.parse(data);

    const [modul] = await pool.query(
      "SELECT status FROM lab_modules WHERE LOWER(title) = ? LIMIT 1",
      [NAMA_MODUL]
    );

    if (modul.length > 0) {
      data.status = modul[0].status === "nonaktif" ? "Nonaktif" : "Aktif";
    }

    res.json({ ...data, updatedAt: rows[0].updated_at });
  } catch (error) {
    console.error("Gagal mengambil parameter:", error.message);
    res.status(500).json({ message: "Gagal mengambil data parameter." });
  }
});

// Khusus admin: menyimpan parameter
router.put("/", autentikasi, khususAdmin, async (req, res) => {
  try {
    const { groups, status } = req.body;

    if (!Array.isArray(groups)) {
      return res.status(400).json({
        message: "Format data tidak valid: groups wajib berupa array.",
      });
    }

    const dataJson = JSON.stringify({ groups, status });

    const [result] = await pool.query(
      "UPDATE propelan_parameter SET data_json = ? WHERE id = 1",
      [dataJson]
    );

    if (result.affectedRows === 0) {
      await pool.query(
        "INSERT INTO propelan_parameter (id, data_json) VALUES (1, ?)",
        [dataJson]
      );
    }

    if (status) {
      await pool.query(
        "UPDATE lab_modules SET status = ? WHERE LOWER(title) = ?",
        [status === "Nonaktif" ? "nonaktif" : "aktif", NAMA_MODUL]
      );
    }

    res.json({ message: "Parameter berhasil disimpan." });
  } catch (error) {
    console.error("Gagal menyimpan parameter:", error.message);
    res.status(500).json({ message: "Gagal menyimpan data parameter." });
  }
});

module.exports = router;