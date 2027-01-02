import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'

import { useBahasa } from '../i18n/BahasaContext.jsx'
import TombolBahasa from '../components/TombolBahasa.jsx'

const API_BASE = 'http://localhost:3000/api'

const inputKelas =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200'

function cekFormatPassword(password) {
  if (password.length < 8) return 'Password minimal 8 karakter.'
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return 'Password harus mengandung kombinasi huruf dan angka.'
  }
  return ''
}

export default function ResetPassword() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') || ''

  // memeriksa | valid | tidak-valid | selesai
  const [status, setStatus] = useState(token ? 'memeriksa' : 'tidak-valid')
  const [password, setPassword] = useState('')
  const [konfirmasi, setKonfirmasi] = useState('')
  const [lihatPassword, setLihatPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { t } = useBahasa()

  // Pastikan tautan masih berlaku sebelum form ditampilkan.
  useEffect(() => {
    if (!token) return undefined

    let aktif = true

    fetch(`${API_BASE}/reset-password/cek?token=${encodeURIComponent(token)}`)
      .then((response) => response.json())
      .then((data) => {
        if (aktif) setStatus(data.valid ? 'valid' : 'tidak-valid')
      })
      .catch(() => {
        if (aktif) setStatus('tidak-valid')
      })

    return () => {
      aktif = false
    }
  }, [token])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const pesanFormat = cekFormatPassword(password)

    if (pesanFormat) {
      setError(pesanFormat)
      return
    }

    if (password !== konfirmasi) {
      setError('Konfirmasi password tidak sama.')
      return
    }

    try {
      setLoading(true)

      const response = await fetch(`${API_BASE}/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password, konfirmasi }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.message || 'Gagal mengubah password.')
        return
      }

      setStatus('selesai')
    } catch {
      setError('Tidak dapat terhubung ke server. Pastikan backend berjalan.')
    } finally {
      setLoading(false)
    }
  }

  const tombolKe = (to, teks) => (
    <Link
      to={to}
      className="block w-full rounded-full bg-orange-500 py-3 text-center font-semibold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600"
    >
      {teks}
    </Link>
  )

  const renderIsi = () => {
    if (status === 'memeriksa') {
      return (
        <p className="mt-7 text-center text-sm text-slate-500" role="status">{t('Memeriksa tautan...')}</p>
      )
    }

    if (status === 'tidak-valid') {
      return (
        <div className="mt-7 space-y-5 text-center">
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-3 text-sm text-red-700" role="alert">{t('Tautan tidak valid atau sudah kedaluwarsa. Silakan minta tautan reset password yang baru.')}</p>
          {tombolKe('/lupa-password', t('Minta Tautan Baru'))}
        </div>
      )
    }

    if (status === 'selesai') {
      return (
        <div className="mt-7 space-y-5 text-center">
          <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-3 text-sm text-emerald-800" role="status">{t('Password berhasil diubah. Silakan login dengan password baru Anda.')}</p>
          {tombolKe('/login', t('Masuk'))}
        </div>
      )
    }

    return (
      <>
        <p className="mt-3 text-center text-sm">{t('Buat password baru untuk akun Anda.')}</p>

        <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-4">
          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-slate-700">{t('Password Baru')}</label>
            <input
              id="password"
              type={lihatPassword ? 'text' : 'password'}
              placeholder={t('Minimal 8 karakter, huruf dan angka')}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              className={inputKelas}
            />
          </div>

          <div>
            <label htmlFor="konfirmasi" className="mb-1.5 block text-sm font-semibold text-slate-700">{t('Konfirmasi Password')}</label>
            <input
              id="konfirmasi"
              type={lihatPassword ? 'text' : 'password'}
              placeholder={t('Ulangi password baru')}
              value={konfirmasi}
              onChange={(e) => setKonfirmasi(e.target.value)}
              autoComplete="new-password"
              className={inputKelas}
            />
          </div>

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
            {loading ? t('Menyimpan...') : t('Simpan Password Baru')}
          </button>
        </form>
      </>
    )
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

        <h1 className="mt-4 text-center text-2xl font-bold text-blue-950">{t('Reset Password')}</h1>
        <div className="mx-auto mt-3 h-1 w-12 rounded-full bg-orange-500" />

        {renderIsi()}
      </section>
    </main>
  )
}