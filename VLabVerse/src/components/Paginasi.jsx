import { useBahasa } from '../i18n/BahasaContext.jsx'

export const PER_HALAMAN = 5

function daftarNomor(aktif, total) {
  const nomor = [...new Set([1, aktif - 1, aktif, aktif + 1, total])]
    .filter((n) => n >= 1 && n <= total)
    .sort((a, b) => a - b)
  return nomor.flatMap((n, i) => (i > 0 && n - nomor[i - 1] > 1 ? [`jeda-${n}`, n] : [n]))
}

const tombol =
  'grid h-9 min-w-9 place-items-center rounded-lg border px-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40'
const biasa = 'border-slate-300 bg-white text-slate-700 enabled:hover:border-blue-600 enabled:hover:bg-blue-50'

export default function Paginasi({ halaman, totalData, onGanti }) {
  const { t: terjemah } = useBahasa()
  // halaman admin tetap bahasa Indonesia
  const t = (x) => (window.location.pathname.startsWith('/pengguna') ? terjemah(x) : x)
  const totalHalaman = Math.ceil(totalData / PER_HALAMAN)
  if (totalHalaman <= 1) return null

  const awal = (halaman - 1) * PER_HALAMAN + 1
  const akhir = Math.min(halaman * PER_HALAMAN, totalData)

  return (
    <nav aria-label="Halaman riwayat" className="mt-4 flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-slate-500">
        Data {awal}–{akhir} {t('dari')} {totalData}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" aria-label={t('Halaman sebelumnya')} disabled={halaman === 1} onClick={() => onGanti(halaman - 1)} className={`${tombol} ${biasa}`}>
          ‹
        </button>
        {daftarNomor(halaman, totalHalaman).map((n) =>
          typeof n === 'string' ? (
            <span key={n} className="px-1 text-slate-400">…</span>
          ) : (
            <button
              key={n}
              type="button"
              aria-current={n === halaman ? 'page' : undefined}
              onClick={() => onGanti(n)}
              className={`${tombol} ${n === halaman ? 'border-orange-500 bg-orange-500 text-white' : biasa}`}
            >
              {n}
            </button>
          ),
        )}
        <button type="button" aria-label={t('Halaman berikutnya')} disabled={halaman === totalHalaman} onClick={() => onGanti(halaman + 1)} className={`${tombol} ${biasa}`}>
          ›
        </button>
      </div>
    </nav>
  )
}