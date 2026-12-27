import { useEffect, useRef, useState } from 'react'
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined'

import { useBahasa } from '../i18n/BahasaContext.jsx'

// Ikon centang (berhasil) / tanda seru (gagal), SVG langsung supaya tidak bergantung nama ikon MUI.
function IkonStatus({ error }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${error ? 'text-red-600' : 'text-emerald-600'}`}
    >
      <circle cx="12" cy="12" r="9" />
      {error ? (
        <>
          <path d="M12 8v5" />
          <path d="M12 16.5h.01" />
        </>
      ) : (
        <path d="M8 12.5l3 3 5-6" />
      )}
    </svg>
  )
}

// Notifikasi: muncul di atas (kanan atas di desktop, tengah atas di HP), hilang otomatis 4 detik.
// Props sama seperti sebelumnya: open, message, severity ('success' | 'error'), onClose.
function Notification({ open, message, severity = 'success', onClose }) {
  // Simpan isi terakhir supaya teks tidak hilang lebih dulu saat animasi menutup.
  const [terakhir, setTerakhir] = useState({ message, severity })

  if (open && (terakhir.message !== message || terakhir.severity !== severity)) {
    setTerakhir({ message, severity })
  }

  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  })

  useEffect(() => {
    if (!open) return

    const timer = setTimeout(() => onCloseRef.current?.(), 4000)

    return () => clearTimeout(timer)
  }, [open, message])

  const isError = terakhir.severity === 'error'
  const { t: terjemah } = useBahasa()
  // halaman admin tetap bahasa Indonesia
  const t = (x) => (window.location.pathname.startsWith('/pengguna') ? terjemah(x) : x)

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-4 z-100 flex justify-center px-4 md:top-6 md:justify-end md:px-8"
      aria-live="polite"
    >
      <div
        role={isError ? 'alert' : 'status'}
        aria-hidden={!open}
        className={`flex w-full max-w-sm items-start gap-3 rounded-xl border-l-4 bg-white p-4 shadow-xl ring-1 ring-slate-200 transition duration-300 motion-reduce:transition-none ${
          isError ? 'border-red-500' : 'border-emerald-500'
        } ${
          open
            ? 'pointer-events-auto translate-y-0 opacity-100'
            : '-translate-y-4 opacity-0'
        }`}
      >
        <IkonStatus error={isError} />

        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-slate-800">
            {isError ? t('Gagal') : t('Berhasil')}
          </p>
          <p className="mt-0.5 text-sm leading-snug break-words text-slate-600">
            {terakhir.message}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onClose?.()}
          tabIndex={open ? 0 : -1}
          aria-label={t('Tutup notifikasi')}
          className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
        >
          <CloseOutlinedIcon fontSize="small" />
        </button>
      </div>
    </div>
  )
}

export default Notification