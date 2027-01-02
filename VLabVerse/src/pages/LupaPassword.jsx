import { useState } from 'react'
import { Link } from 'react-router-dom'

import { useBahasa } from '../i18n/BahasaContext.jsx'
import TombolBahasa from '../components/TombolBahasa.jsx'

const API_URL = 'http://localhost:3000/api/lupa-password'

export default function LupaPassword() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [pesanBerhasil, setPesanBerhasil] = useState('')
  const { t, bahasa } = useBahasa()

  const handleKirim = async (e) => {
    e.preventDefault()
    setError('')

    if (!email.trim()) {
      setError('Email wajib diisi.')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Format email tidak valid.')
      return
    }

    try {
      setLoading(true)

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), bahasa }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.message || 'Gagal mengirim tautan reset password.')
        return
      }

      setPesanBerhasil(data.message)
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
        <Link to="/" className="mx-auto block w-fit font-display text-2xl font-bold text-blue-950 uppercase"
        >
          V-Lab<span className="text-blue-600">Verse</span>
        </Link>

        <h1 className="mt-4 text-center text-2xl font-bold text-blue-950">{t('Lupa Password')}</h1>
        <div className="mx-auto mt-3 h-1 w-12 rounded-full bg-orange-500" />

        {pesanBerhasil ? (
          <div className="mt-7 space-y-5 text-center">
            <div className="mx-auto grid size-14 place-items-center rounded-full bg-emerald-50 text-emerald-600">
              <svg
                viewBox="0 0 24 24"
                width="30"
                height="30"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="M3 7l9 6 9-6" />
              </svg>
            </div>

            <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-3 text-sm text-emerald-800" role="status">{t(pesanBerhasil)}</p>

            <p className="text-xs text-slate-500">
              {t('Tautan berlaku 30 menit. Belum menerima email? Tunggu sebentar lalu')}{' '}
              <button
                type="button"
                onClick={() => setPesanBerhasil('')}
                className="cursor-pointer font-semibold text-blue-700 hover:underline"
              >{t('kirim ulang')}</button>
              .
            </p>

            <Link
              to="/login"
              className="block w-full rounded-full bg-orange-500 py-3 font-semibold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600"
            >{t('Kembali ke Login')}</Link>
          </div>
        ) : (
          <>
            <p className="mt-3 text-center text-sm">{t('Masukkan email akun Anda. Kami akan mengirim tautan untuk membuat password baru.')}</p>

            <form onSubmit={handleKirim} noValidate className="mt-7 space-y-4">
              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-sm font-semibold text-slate-700"
                >
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder={t('Masukkan email di sini')}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="username"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200"
                />
              </div>

              {error && (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{t(error)}</p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full cursor-pointer rounded-full bg-orange-500 py-3 font-semibold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600 disabled:cursor-wait disabled:opacity-70"
              >
                {loading ? t('Mengirim...') : t('Kirim Tautan Reset')}
              </button>
            </form>

            <p className="mt-5 text-center text-sm">
              {t('Ingat password Anda?')}{' '}
              <Link to="/login" className="font-semibold text-blue-700 hover:underline">{t('Masuk')}</Link>
            </p>
          </>
        )}
      </section>
    </main>
  )
}