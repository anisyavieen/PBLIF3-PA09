import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { useBahasa } from '../i18n/BahasaContext.jsx'
import TombolBahasa from '../components/TombolBahasa.jsx'

const API_URL = 'http://localhost:3000/api/login'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [lihatPassword, setLihatPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const navigate = useNavigate()
  const { t } = useBahasa()

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')

    if (!email.trim() || !password) {
      setError('Email dan password wajib diisi.')
      return
    }

    try {
      setLoading(true)

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.message || 'Login gagal. Periksa email dan password.')
        return
      }

      if (!data.token || !data.user) {
        setError('Data login dari server tidak lengkap.')
        return
      }

      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))

      if (data.user.role === 'pengguna') {
        // Pengguna umum masuk ke panel pengguna umum.
        navigate('/pengguna/riwayat', { replace: true })
      } else if (
        data.user.role === 'admin' ||
        data.user.role === 'super_admin'
      ) {
        navigate('/dashboard', { replace: true })
      } else {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        setError('Role akun tidak dikenali.')
      }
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

        <h1 className="mt-4 text-center text-2xl font-bold text-blue-950">{t('Masuk ke V-LabVerse')}</h1>
        <div className="mx-auto mt-3 h-1 w-12 rounded-full bg-orange-500" />
        <p className="mt-3 text-center text-sm">{t('Masuk sebagai Admin atau Pengguna Umum untuk melanjutkan.')}</p>

        <form onSubmit={handleLogin} className="mt-7 space-y-4">
          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-slate-700">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder={t('Masukkan email di sini')}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              required
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-slate-700">Password</label>
            <input
              id="password"
              name="password"
              type={lihatPassword ? 'text' : 'password'}
              placeholder={t('Masukkan password di sini')}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200"
            />
          </div>

          <div className="flex items-center justify-between">
            <label className="flex w-fit cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={lihatPassword}
                onChange={(e) => setLihatPassword(e.target.checked)}
                className="size-4 accent-blue-600"
              />
              {t('Lihat password')}
            </label>

            <Link to="/lupa-password" className="text-sm font-semibold text-blue-700 hover:underline">
              Lupa password?
            </Link>
          </div>

          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{t(error)}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full cursor-pointer rounded-full bg-orange-500 py-3 font-semibold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600 disabled:cursor-wait disabled:opacity-70"
          >
            {loading ? t('Memproses...') : t('Masuk')}
          </button>
        </form>

        <p className="mt-5 text-center text-sm">
          {t('Belum punya akun?')}{' '}
          <Link to="/register" className="font-semibold text-blue-700 hover:underline">{t('Daftar')}</Link>
        </p>
      </section>
    </main>
  )
}