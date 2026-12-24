export const API_RIWAYAT = 'http://localhost:3000/api/riwayat'

export function headerLogin() {
  const token = localStorage.getItem('token')
  return token ? { Authorization: `Bearer ${token}` } : {}
}

// Dipanggil setiap simulasi selesai di UjiCoba.jsx
export async function simpanHasilSimulasi(data) {
  try {
    const user = JSON.parse(localStorage.getItem('user') || 'null')
    const response = await fetch(API_RIWAYAT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headerLogin() },
      body: JSON.stringify({
        ...data,
        nama: user?.nama ?? user?.name ?? '',
        email: user?.email ?? '',
      }),
    })
    if (!response.ok) throw new Error((await response.json()).message)
  } catch (error) {
    console.error('Gagal menyimpan riwayat:', error)
  }
}