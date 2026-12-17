const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("./db");
const {
  autentikasi,
  khususSuperAdmin,
} = require("./middleware");

const router = express.Router();

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email dan password wajib diisi.",
      });
    }

    const [users] = await pool.execute(
      `SELECT id, nama, email, password, role, status
       FROM users
       WHERE email = ?`,
      [email.trim()]
    );

    if (users.length === 0) {
      return res.status(401).json({
        message: "Email atau password salah.",
      });
    }

    const user = users[0];
    const cocok = await bcrypt.compare(password, user.password);

    if (!cocok) {
      return res.status(401).json({
        message: "Email atau password salah.",
      });
    }

    if (user.status !== "aktif") {
      return res.status(403).json({
        message: "Akun Anda sudah dinonaktifkan. Silakan hubungi Super Admin.",
        code: "ACCOUNT_INACTIVE",
      });
    }

    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET,
      { expiresIn: "2h" }
    );

    return res.json({
      message: "Login berhasil.",
      token,
      user: {
        id: user.id,
        nama: user.nama,
        email: user.email,
        role: user.role,
        status: user.status,
      },
    });
  } catch (error) {
    console.error("Login gagal:", error);

    return res.status(500).json({
      message: "Terjadi kesalahan pada server.",
    });
  }
});

// REGISTRASI PENGGUNA (tanpa login)
router.post("/register", async (req, res) => {
  try {
    const { nama, email, password } = req.body;

    if (
      typeof nama !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !nama.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "Nama, email, dan password wajib diisi.",
      });
    }

    const namaBersih = nama.trim();
    const emailBersih = email.trim().toLowerCase();

    if (namaBersih.length > 100 || emailBersih.length > 100) {
      return res.status(400).json({
        message: "Nama dan email maksimal 100 karakter.",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailBersih)) {
      return res.status(400).json({
        message: "Format email tidak valid.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password minimal 8 karakter.",
      });
    }

    if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      return res.status(400).json({
        message: "Password harus mengandung kombinasi huruf dan angka.",
      });
    }

    const hash = await bcrypt.hash(password, 12);

    // role ditentukan server, bukan dari form
    await pool.execute(
      `INSERT INTO users (nama, email, password, role, status)
       VALUES (?, ?, ?, 'pengguna', 'aktif')`,
      [namaBersih, emailBersih, hash]
    );

    return res.status(201).json({
      message: "Registrasi berhasil. Silakan login.",
    });
  } catch (error) {
    // kolom email bersifat unik
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "Email sudah terdaftar.",
      });
    }

    console.error("Registrasi gagal:", error);

    return res.status(500).json({
      message: "Terjadi kesalahan pada server.",
    });
  }
});

// DAFTAR AKUN ADMIN
router.get(
  "/admins",
  autentikasi,
  khususSuperAdmin,
  async (req, res) => {
    try {
      const [admins] = await pool.execute(
        `SELECT id, nama, email, role, status
         FROM users
         WHERE role = 'admin'
         ORDER BY id DESC`
      );

      res.json(admins);
    } catch (error) {
      console.error("Gagal mengambil admin:", error);

      res.status(500).json({
        message: "Gagal mengambil data admin.",
      });
    }
  }
);

// TAMBAH AKUN ADMIN
router.post(
  "/admins",
  autentikasi,
  khususSuperAdmin,
  async (req, res) => {
    try {
      const { nama, email, password, status } = req.body;

      if (!nama?.trim() || !email?.trim() || !password) {
        return res.status(400).json({
          message: "Nama, email, dan password wajib diisi.",
        });
      }

      if (password.length < 8) {
        return res.status(400).json({
          message: "Password minimal 8 karakter.",
        });
      }

      if (
        status !== undefined &&
        !["aktif", "nonaktif"].includes(status)
      ) {
        return res.status(400).json({
          message: "Status harus aktif atau nonaktif.",
        });
      }

      const [existing] = await pool.execute(
        "SELECT id FROM users WHERE email = ?",
        [email.trim()]
      );

      if (existing.length > 0) {
        return res.status(409).json({
          message: "Email sudah terdaftar.",
        });
      }

      const statusAkun = status || "aktif";
      const hash = await bcrypt.hash(password, 12);

      const [result] = await pool.execute(
        `INSERT INTO users (nama, email, password, role, status)
         VALUES (?, ?, ?, 'admin', ?)`,
        [nama.trim(), email.trim(), hash, statusAkun]
      );

      res.status(201).json({
        message: "Akun admin berhasil ditambahkan.",
        id: result.insertId,
      });
    } catch (error) {
      console.error("Gagal menambahkan admin:", error);

      res.status(500).json({
        message: "Gagal menambahkan akun admin.",
      });
    }
  }
);

// EDIT AKUN ADMIN
router.put(
  "/admins/:id",
  autentikasi,
  khususSuperAdmin,
  async (req, res) => {
    try {
      const { id } = req.params;
      const { nama, email, password, status } = req.body;

      if (!nama?.trim() || !email?.trim()) {
        return res.status(400).json({
          message: "Nama dan email wajib diisi.",
        });
      }

      if (!["aktif", "nonaktif"].includes(status)) {
        return res.status(400).json({
          message: "Status harus aktif atau nonaktif.",
        });
      }

      const [admins] = await pool.execute(
        "SELECT id FROM users WHERE id = ? AND role = 'admin'",
        [id]
      );

      if (admins.length === 0) {
        return res.status(404).json({
          message: "Akun admin tidak ditemukan.",
        });
      }

      const [existing] = await pool.execute(
        "SELECT id FROM users WHERE email = ? AND id <> ?",
        [email.trim(), id]
      );

      if (existing.length > 0) {
        return res.status(409).json({
          message: "Email sudah digunakan akun lain.",
        });
      }

      if (password) {
        if (password.length < 8) {
          return res.status(400).json({
            message: "Password minimal 8 karakter.",
          });
        }

        const hash = await bcrypt.hash(password, 12);

        await pool.execute(
          `UPDATE users
           SET nama = ?, email = ?, password = ?, status = ?
           WHERE id = ? AND role = 'admin'`,
          [nama.trim(), email.trim(), hash, status, id]
        );
      } else {
        await pool.execute(
          `UPDATE users
           SET nama = ?, email = ?, status = ?
           WHERE id = ? AND role = 'admin'`,
          [nama.trim(), email.trim(), status, id]
        );
      }

      res.json({
        message: "Akun admin berhasil diperbarui.",
      });
    } catch (error) {
      console.error("Gagal mengedit admin:", error);

      res.status(500).json({
        message: "Gagal memperbarui akun admin.",
      });
    }
  }
);

// HAPUS AKUN ADMIN
router.delete(
  "/admins/:id",
  autentikasi,
  khususSuperAdmin,
  async (req, res) => {
    try {
      const { id } = req.params;

      const [result] = await pool.execute(
        "DELETE FROM users WHERE id = ? AND role = 'admin'",
        [id]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({
          message: "Akun admin tidak ditemukan.",
        });
      }

      res.json({
        message: "Akun admin berhasil dihapus.",
      });
    } catch (error) {
      console.error("Gagal menghapus admin:", error);

      res.status(500).json({
        message: "Gagal menghapus akun admin.",
      });
    }
  }
);

// UBAH PASSWORD SUPER ADMIN
router.put("/superadmin/password", autentikasi, khususSuperAdmin, async (req, res) => {
  try {
    const { passwordLama, passwordBaru, konfirmasi } = req.body;

    if ([passwordLama, passwordBaru, konfirmasi].some((v) => typeof v !== "string" || !v)) {
      return res.status(400).json({ message: "Semua kolom password wajib diisi." });
    }
    if (passwordBaru.length < 8 || !/[A-Za-z]/.test(passwordBaru) || !/\d/.test(passwordBaru)) {
      return res.status(400).json({ message: "Password minimal 8 karakter, kombinasi huruf dan angka." });
    }
    if (passwordBaru !== konfirmasi) {
      return res.status(400).json({ message: "Konfirmasi password tidak sama." });
    }
    if (passwordBaru === passwordLama) {
      return res.status(400).json({ message: "Password baru tidak boleh sama dengan yang lama." });
    }

    const [users] = await pool.execute("SELECT password FROM users WHERE id = ?", [req.user.id]);
    if (users.length === 0) {
      return res.status(404).json({ message: "Akun tidak ditemukan." });
    }

    const cocok = await bcrypt.compare(passwordLama, users[0].password);
    if (!cocok) {
      return res.status(400).json({ message: "Password saat ini salah." });
    }

    const hash = await bcrypt.hash(passwordBaru, 12);
    await pool.execute("UPDATE users SET password = ? WHERE id = ?", [hash, req.user.id]);

    res.json({ message: "Password berhasil diubah." });
  } catch (error) {
    console.error("Gagal mengubah password:", error);
    res.status(500).json({ message: "Terjadi kesalahan pada server." });
  }
});

// UBAH NAMA & EMAIL SUPER ADMIN
router.put("/superadmin/profil", autentikasi, khususSuperAdmin, async (req, res) => {
  try {
    const { nama, email } = req.body;

    if (typeof nama !== "string" || typeof email !== "string" || !nama.trim() || !email.trim()) {
      return res.status(400).json({ message: "Nama dan email wajib diisi." });
    }

    const namaBersih = nama.trim();
    const emailBersih = email.trim().toLowerCase();

    if (namaBersih.length > 100 || emailBersih.length > 100) {
      return res.status(400).json({ message: "Nama dan email maksimal 100 karakter." });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailBersih)) {
      return res.status(400).json({ message: "Format email tidak valid." });
    }

    await pool.execute("UPDATE users SET nama = ?, email = ? WHERE id = ?", [
      namaBersih,
      emailBersih,
      req.user.id,
    ]);

    res.json({
      message: "Informasi akun berhasil diperbarui.",
      user: { nama: namaBersih, email: emailBersih },
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "Email sudah digunakan akun lain." });
    }
    console.error("Gagal mengubah profil:", error);
    res.status(500).json({ message: "Terjadi kesalahan pada server." });
  }
});

module.exports = router;