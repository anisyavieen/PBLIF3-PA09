import { useState } from 'react'

import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined'
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined'

import Notification from '../components/Notification'

/* =====================================================================
   Halaman Profil Super Admin
   Dibuka dari blok "Super Admin VLabVerse" di bagian bawah sidebar.
   Route usulan: /dashboard/profil
   Berisi 2 bagian terpisah: Informasi Akun (nama & email) dan Ubah Password.
   Keduanya sudah tersambung ke backend.
   ===================================================================== */

const MIN_PANJANG = 8
const API_URL = 'http://localhost:3000/api/superadmin/password'
const PROFIL_URL = 'http://localhost:3000/api/superadmin/profil'

const inputCls =
  'w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-100'
const labelCls = 'mb-1.5 block text-sm font-semibold text-slate-700'
const okCls = 'border-slate-300 focus:border-blue-600 focus:ring-blue-200'
const errCls = 'border-red-500 focus:border-red-500 focus:ring-red-200'

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('user')) || {}
  } catch {
    return {}
  }
}

/* ---------- Validasi ---------- */
function validasiProfil({ nama, email }) {
  const e = {}
  if (!nama.trim()) e.nama = 'Nama wajib diisi'
  if (!email.trim()) e.email = 'Email wajib diisi'
  else if (!/^\S+@\S+\.\S+$/.test(email.trim())) e.email = 'Format email tidak valid'
  return e
}

function validasiPassword({ lama, baru, ulang }) {
  const e = {}
  if (!lama) e.lama = 'Password saat ini wajib diisi'

  if (!baru) e.baru = 'Password baru wajib diisi'
  else if (baru.length < MIN_PANJANG) e.baru = `Password baru minimal ${MIN_PANJANG} karakter`
  else if (!/[a-zA-Z]/.test(baru) || !/\d/.test(baru)) e.baru = 'Password baru harus mengandung huruf dan angka'
  else if (lama && baru === lama) e.baru = 'Password baru tidak boleh sama dengan password saat ini'

  if (!ulang) e.ulang = 'Konfirmasi password wajib diisi'
  else if (baru && ulang !== baru) e.ulang = 'Konfirmasi password tidak sama dengan password baru'

  return e
}

/* ---------- Kekuatan password (0-4) ---------- */
function hitungKekuatan(pw) {
  if (!pw) return 0
  let skor = 0
  if (pw.length >= MIN_PANJANG) skor++
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) skor++
  if (/\d/.test(pw)) skor++
  if (/[^a-zA-Z0-9]/.test(pw)) skor++
  return skor
}

const LABEL_KEKUATAN = ['', 'Lemah', 'Cukup', 'Kuat', 'Sangat kuat']
const WARNA_KEKUATAN = ['bg-slate-200', 'bg-red-500', 'bg-orange-500', 'bg-emerald-500', 'bg-emerald-600']
const TEKS_KEKUATAN = ['text-slate-500', 'text-red-600', 'text-orange-600', 'text-emerald-600', 'text-emerald-700']

/* ---------- Komponen kecil ---------- */
function Pesan({ id, children }) {
  if (!children) return null
  return (
    <p id={id} role="alert" className="mt-1.5 text-sm font-medium text-red-600">
      {children}
    </p>
  )
}

function KolomTeks({ id, label, type = 'text', value, onChange, onBlur, error, autoComplete, disabled }) {
  return (
    <div>
      <label htmlFor={id} className={labelCls}>{label}</label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        autoComplete={autoComplete}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`${inputCls} ${error ? errCls : okCls}`}
      />
      <Pesan id={`${id}-error`}>{error}</Pesan>
    </div>
  )
}

function KolomPassword({ id, label, value, onChange, onBlur, error, autoComplete, disabled, children }) {
  const [tampil, setTampil] = useState(false)

  return (
    <div>
      <label htmlFor={id} className={labelCls}>{label}</label>
      <div className="relative">
        <input
          id={id}
          type={tampil ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          autoComplete={autoComplete}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`${inputCls} pr-11 ${error ? errCls : okCls}`}
        />
        <button
          type="button"
          onClick={() => setTampil((t) => !t)}
          tabIndex={-1}
          aria-label={tampil ? 'Sembunyikan password' : 'Tampilkan password'}
          className="absolute inset-y-0 right-0 grid w-11 cursor-pointer place-items-center rounded-r-lg text-slate-400 transition hover:text-slate-600"
        >
          {tampil ? <VisibilityOffOutlinedIcon fontSize="small" /> : <VisibilityOutlinedIcon fontSize="small" />}
        </button>
      </div>
      {children}
      <Pesan id={`${id}-error`}>{error}</Pesan>
    </div>
  )
}

const btnPrimer =
  'cursor-pointer rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600 focus:ring-2 focus:ring-orange-200 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60'
const btnSekunder =
  'cursor-pointer rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60'

/* =====================================================================
   Halaman
   ===================================================================== */
export default function ProfilSuperAdmin() {
  const user = getStoredUser()
  const awal = { nama: user.nama || user.name || '', email: user.email || '' }

  const [notice, setNotice] = useState(null)

  /* ---------- Bagian 1: nama & email ---------- */
  const [profil, setProfil] = useState(awal)
  const [tProfil, setTProfil] = useState({})
  const [simpanProfil, setSimpanProfil] = useState(false)

  const errProfil = validasiProfil(profil)
  const profilBerubah = profil.nama !== awal.nama || profil.email !== awal.email

  const kirimProfil = async (event) => {
    event.preventDefault()
    setTProfil({ nama: true, email: true })
    if (Object.keys(errProfil).length > 0) return

    try {
      setSimpanProfil(true)

      const response = await fetch(PROFIL_URL, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ nama: profil.nama.trim(), email: profil.email.trim() }),
      })

      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.message || 'Gagal memperbarui informasi akun.')

      // perbarui data user yang tersimpan di browser
      localStorage.setItem('user', JSON.stringify({ ...getStoredUser(), ...data.user }))

      setNotice({ type: 'success', message: 'Informasi akun berhasil diperbarui.' })

      // muat ulang supaya nama dan email di sidebar ikut berubah
      setTimeout(() => window.location.reload(), 1200)
    } catch (error) {
      setNotice({ type: 'error', message: error.message || 'Gagal memperbarui informasi akun.' })
    } finally {
      setSimpanProfil(false)
    }
  }

  const resetProfil = () => {
    setProfil(awal)
    setTProfil({})
  }

  /* ---------- Bagian 2: password ---------- */
  const [pw, setPw] = useState({ lama: '', baru: '', ulang: '' })
  const [tPw, setTPw] = useState({})
  const [simpanPw, setSimpanPw] = useState(false)

  const errPw = validasiPassword(pw)
  const kekuatan = hitungKekuatan(pw.baru)

  const kirimPassword = async (event) => {
    event.preventDefault()
    setTPw({ lama: true, baru: true, ulang: true })
    if (Object.keys(errPw).length > 0) return

    try {
      setSimpanPw(true)

      const response = await fetch(API_URL, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          passwordLama: pw.lama,
          passwordBaru: pw.baru,
          konfirmasi: pw.ulang,
        }),
      })

      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.message || 'Gagal mengubah password.')

      resetPassword()
      setNotice({ type: 'success', message: 'Password berhasil diubah.' })
    } catch (error) {
      setNotice({ type: 'error', message: error.message || 'Gagal mengubah password.' })
    } finally {
      setSimpanPw(false)
    }
  }

  function resetPassword() {
    setPw({ lama: '', baru: '', ulang: '' })
    setTPw({})
  }

  const syarat = [
    { ok: pw.baru.length >= MIN_PANJANG, teks: `Minimal ${MIN_PANJANG} karakter` },
    { ok: /[a-zA-Z]/.test(pw.baru) && /\d/.test(pw.baru), teks: 'Mengandung huruf dan angka' },
    { ok: /[^a-zA-Z0-9]/.test(pw.baru), teks: 'Disarankan memakai simbol (mis. ! @ #)' },
  ]

  return (
    <main className="mx-auto w-full max-w-5xl text-left text-slate-800">
      <header className="rounded-2xl border border-blue-400/20 bg-linear-to-r from-[#0a1f47] to-blue-700 p-6 text-white md:p-8">
        <h1 className="text-2xl font-bold text-white md:text-3xl">Profil Super Admin</h1>

        <p className="mt-2 text-blue-50">
          Perbarui nama, email, dan password akun super admin V-LabVerse.
        </p>

        <p className="mt-3 border-l-4 border-orange-500 pl-3 text-sm text-blue-100">
          Jangan bagikan password kepada siapa pun, termasuk sesama admin.
        </p>
      </header>

      {/* Informasi akun */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <h2 className="mb-5 border-l-4 border-orange-500 pl-3 text-xl font-bold text-blue-950">
          Informasi Akun
        </h2>

        <form onSubmit={kirimProfil} noValidate>
          <div className="grid gap-5 md:grid-cols-2">
            <KolomTeks
              id="profil-nama"
              label="Nama"
              value={profil.nama}
              onChange={(e) => setProfil((p) => ({ ...p, nama: e.target.value }))}
              onBlur={() => setTProfil((t) => ({ ...t, nama: true }))}
              error={tProfil.nama ? errProfil.nama : ''}
              autoComplete="name"
              disabled={simpanProfil}
            />
            <KolomTeks
              id="profil-email"
              label="Email"
              type="email"
              value={profil.email}
              onChange={(e) => setProfil((p) => ({ ...p, email: e.target.value }))}
              onBlur={() => setTProfil((t) => ({ ...t, email: true }))}
              error={tProfil.email ? errProfil.email : ''}
              autoComplete="email"
              disabled={simpanProfil}
            />
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
            <button type="button" onClick={resetProfil} disabled={simpanProfil || !profilBerubah} className={btnSekunder}>
              Batalkan
            </button>
            <button type="submit" disabled={simpanProfil || !profilBerubah} className={btnPrimer}>
              {simpanProfil ? 'Menyimpan...' : 'Simpan informasi'}
            </button>
          </div>
        </form>
      </section>

      {/* Ubah password */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <h2 className="mb-5 border-l-4 border-orange-500 pl-3 text-xl font-bold text-blue-950">
          Ubah Password
        </h2>

        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_18rem]">
          <form onSubmit={kirimPassword} noValidate className="space-y-5">
            <KolomPassword
              id="pw-lama"
              label="Password saat ini"
              value={pw.lama}
              onChange={(e) => setPw((p) => ({ ...p, lama: e.target.value }))}
              onBlur={() => setTPw((t) => ({ ...t, lama: true }))}
              error={tPw.lama ? errPw.lama : ''}
              autoComplete="current-password"
              disabled={simpanPw}
            />

            <KolomPassword
              id="pw-baru"
              label="Password baru"
              value={pw.baru}
              onChange={(e) => setPw((p) => ({ ...p, baru: e.target.value }))}
              onBlur={() => setTPw((t) => ({ ...t, baru: true }))}
              error={tPw.baru ? errPw.baru : ''}
              autoComplete="new-password"
              disabled={simpanPw}
            >
              {pw.baru && (
                <div className="mt-2.5">
                  <div className="flex gap-1.5" aria-hidden="true">
                    {[1, 2, 3, 4].map((i) => (
                      <span
                        key={i}
                        className={`h-1.5 flex-1 rounded-full transition ${
                          i <= kekuatan ? WARNA_KEKUATAN[kekuatan] : 'bg-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                  <p className={`mt-1.5 text-xs font-semibold ${TEKS_KEKUATAN[kekuatan]}`}>
                    Kekuatan password: {LABEL_KEKUATAN[kekuatan] || 'Terlalu pendek'}
                  </p>
                </div>
              )}
            </KolomPassword>

            <KolomPassword
              id="pw-ulang"
              label="Konfirmasi password baru"
              value={pw.ulang}
              onChange={(e) => setPw((p) => ({ ...p, ulang: e.target.value }))}
              onBlur={() => setTPw((t) => ({ ...t, ulang: true }))}
              error={tPw.ulang ? errPw.ulang : ''}
              autoComplete="new-password"
              disabled={simpanPw}
            />

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              <button type="button" onClick={resetPassword} disabled={simpanPw} className={btnSekunder}>
                Reset
              </button>
              <button type="submit" disabled={simpanPw} className={btnPrimer}>
                {simpanPw ? 'Menyimpan...' : 'Simpan password'}
              </button>
            </div>
          </form>

          <aside className="h-fit rounded-xl border border-slate-200 bg-slate-50 p-4">
            <h3 className="mb-3 text-sm font-bold text-blue-950">Syarat password</h3>

            <ul className="space-y-3 text-sm">
              {syarat.map((s) => (
                <li key={s.teks} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-xs font-bold ${
                      s.ok ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-400'
                    }`}
                  >
                    {s.ok ? '✓' : '•'}
                  </span>
                  <span className={s.ok ? 'font-medium text-slate-800' : 'text-slate-600'}>{s.teks}</span>
                </li>
              ))}
            </ul>

            <p className="mt-4 rounded-lg bg-blue-50 p-3 text-xs leading-relaxed text-blue-900">
              Setelah password diubah, gunakan password baru saat login berikutnya.
            </p>
          </aside>
        </div>
      </section>

      <Notification
        open={Boolean(notice)}
        message={notice?.message || ''}
        severity={notice?.type || 'success'}
        onClose={() => setNotice(null)}
      />
    </main>
  )
}