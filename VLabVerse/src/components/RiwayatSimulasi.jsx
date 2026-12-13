const STORAGE_KEY = 'vlab_hasil_simulasi'

// Info pengguna yang sedang login (null kalau belum login).
function ambilPenggunaLogin() {
  try {
    const token = localStorage.getItem('token')
    const user = JSON.parse(localStorage.getItem('user') || 'null')

    if (!token || !user) return null

    return {
      id: user.id ?? null,
      nama: user.nama ?? user.name ?? '',
      email: user.email ?? '',
      role: user.role ?? '',
    }
  } catch {
    return null
  }
}

// Panggil fungsi ini setiap simulasi selesai dijalankan di UjiCoba.jsx
export function simpanHasilSimulasi({ modul, jenis, a, n, rho, pc, ab, wb, hasil }) {
  try {
    const lama = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    const daftar = Array.isArray(lama) ? lama : []
    daftar.push({
      id: Date.now(),
      waktu: new Date().toISOString(),
      modul, jenis, a, n, rho, pc, ab, wb, hasil,
      pengguna: ambilPenggunaLogin(),
    })
    localStorage.setItem(STORAGE_KEY, JSON.stringify(daftar))
  } catch {
    /* abaikan kalau penyimpanan penuh atau diblokir */
  }
}