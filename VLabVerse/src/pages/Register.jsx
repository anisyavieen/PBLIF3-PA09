import { useState } from 'react'
import { Link } from 'react-router-dom'

import { useBahasa } from '../i18n/BahasaContext.jsx'
import TombolBahasa from '../components/TombolBahasa.jsx'

const API_URL = 'http://localhost:3000/api/register'

const kolom = [
  { name: 'nama', label: 'Nama Lengkap', type: 'text', placeholder: 'Masukkan nama lengkap', autoComplete: 'name', maxLength: 100 },
  { name: 'email', label: 'Email', type: 'email', placeholder: 'contoh@email.com', autoComplete: 'email', maxLength: 100 },
  { name: 'password', label: 'Password', type: 'password', placeholder: 'Min. 8 karakter, huruf dan angka', autoComplete: 'new-password', minLength: 8 },
  { name: 'konfirmasi', label: 'Ulangi Password', type: 'password', placeholder: 'Ketik ulang password', autoComplete: 'new-password', minLength: 8 },
]

const formKosong = { nama: '', email: '', password: '', konfirmasi: '' }

const cekFormatPassword = (password) => {
  if (password.length < 8) return 'Password minimal 8 karakter.'
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return 'Password harus mengandung kombinasi huruf dan angka.'
  }
  return ''
}

export default function Register() {
  const [form, setForm] = useState(formKosong)
  const [lihatPassword, setLihatPassword] = useState(false)
  const [error, setError] = useState('')
  const [berhasil, setBerhasil] = useState('')
  const [loading, setLoading] = useState(false)
  const { t } = useBahasa()

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setError('')

    if (!form.nama.trim() || !form.email.trim() || !form.password) {
      setError('Semua kolom wajib diisi.')
      return
    }

    const pesanPassword = cekFormatPassword(form.password)
    if (pesanPassword) {
      setError(pesanPassword)
      return
    }

    if (form.password !== form.konfirmasi) {
      setError('Konfirmasi password tidak sama.')
      return
    }

    try {
      setLoading(true)

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nama: form.nama.trim(),
          email: form.email.trim(),
          password: form.password,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.message || 'Registrasi gagal.')
        return
      }

      setBerhasil(data.message)
      setForm(formKosong)
    } catch {
      setError('Tidak dapat terhubung ke server. Pastikan backend berjalan.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-linear-to-br from-white via-blue-50 to-blue-100 px-4 py-10 font-sans text-slate-600">
      {/* Hiasan latar */}
      <div className="absolute -top-24 -right-24 size-80 rounded-full border-[40px] border-blue-200/60" />
      <div className="absolute -bottom-32 -left-20 size-96 rounded-full bg-blue-200/50 blur-2xl" />
      <div className="absolute top-1/4 left-[12%] size-3 animate-pulse rounded-full bg-orange-400" />
      <div className="absolute right-[16%] bottom-1/4 size-2 animate-pulse rounded-full bg-blue-500" />

      <section className="relative w-full max-w-md rounded-3xl border border-blue-100 bg-white p-7 shadow-2xl shadow-blue-200/60 sm:p-10">
        <div className="mb-4 flex justify-end">
          <TombolBahasa />
        </div>
        <Link to="/" className="mx-auto block w-fit font-display text-2xl font-bold text-blue-950 uppercase">
          V-Lab<span className="text-blue-600">Verse</span>
        </Link>

        <h1 className="mt-4 text-center text-2xl font-bold text-blue-950">{t('Buat Akun Baru')}</h1>
        <div className="mx-auto mt-3 h-1 w-12 rounded-full bg-orange-500" />
        <p className="mt-3 text-center text-sm">{t('Daftar sebagai Pengguna Umum untuk mulai menggunakan laboratorium virtual.')}</p>

        {berhasil ? (
          <div className="mt-7 text-center" role="status">
            <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 font-medium text-emerald-700">{t(berhasil)}</p>
            <Link to="/login" className="mt-5 block rounded-full bg-orange-500 py-3 font-semibold text-white transition hover:bg-orange-600">{t('Masuk Sekarang')}</Link>
          </div>
        ) : (
          <form onSubmit={handleRegister} className="mt-7 space-y-4">
            {kolom.map(({ name, label, type, ...atribut }) => (
              <div key={name}>
                <label htmlFor={name} className="mb-1.5 block text-sm font-semibold text-slate-700">{t(label)}</label>
                <input
                  {...atribut}
                  id={name}
                  name={name}
                  placeholder={t(atribut.placeholder)}
                  type={type === 'password' && lihatPassword ? 'text' : type}
                  value={form[name]}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200"
                />
                {name === 'password' && (
                  <>
                    <p className="mt-1.5 text-xs text-slate-500">{t('Minimal 8 karakter, kombinasi huruf dan angka.')}</p>
                    {form.password && !cekFormatPassword(form.password) && !/[^A-Za-z0-9]/.test(form.password) && (
                      <p className="mt-1 text-xs text-orange-600">{t('Disarankan menambahkan simbol (!, @, #) agar password lebih kuat.')}</p>
                    )}
                  </>
                )}
              </div>
            ))}

            <label className="flex w-fit cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={lihatPassword}
                onChange={(e) => setLihatPassword(e.target.checked)}
                className="size-4 accent-blue-600"
              />
              {t('Lihat password')}
            </label>

            {error && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{t(error)}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full cursor-pointer rounded-full bg-orange-500 py-3 font-semibold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600 disabled:cursor-wait disabled:opacity-70"
            >
              {loading ? t('Memproses...') : t('Daftar')}
            </button>
          </form>
        )}

        {!berhasil && (
          <p className="mt-5 text-center text-sm">
            {t('Sudah punya akun?')}{' '}
            <Link to="/login" className="font-semibold text-blue-700 hover:underline">{t('Masuk')}</Link>
          </p>
        )}
      </section>
    </main>
  )
}