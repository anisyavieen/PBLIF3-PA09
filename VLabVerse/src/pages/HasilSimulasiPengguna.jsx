import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { API_RIWAYAT, headerLogin } from '../components/RiwayatSimulasi.jsx'
import Paginasi, { PER_HALAMAN } from '../components/Paginasi.jsx'

import { useBahasa } from '../i18n/BahasaContext.jsx'

let lokal = 'id-ID'
let tr = (teks) => teks

const pad = (x) => String(x).padStart(2, '0')

const formatWaktu = (iso) => {
  const d = new Date(iso)
  const tanggal = d.toLocaleDateString(lokal, { day: 'numeric', month: 'long', year: 'numeric' })
  return `${tanggal}, ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const format = (v, desimal = 2) =>
  Number(v).toLocaleString(lokal, { minimumFractionDigits: desimal, maximumFractionDigits: desimal })

const kunciTanggal = (iso) => {
  const d = new Date(iso)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const unduhCSV = (row) => {
  const isi = [
    [tr('Tanggal/waktu'), formatWaktu(row.waktu)],
    [tr('Modul'), tr(row.modul)],
    [tr('Jenis propelan'), row.jenis],
    ['a', row.a],
    ['n', row.n],
    [`P (${row.satuan})`, row.pc],
    [tr('Laju bakar (mm/s)'), row.hasil],
  ]
  const kutip = (v) => `"${String(v).replace(/"/g, '""')}"`
  const csv = [isi.map((k) => k[0]), isi.map((k) => k[1])]
    .map((baris) => baris.map(kutip).join(','))
    .join('\n')
  const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `hasil-simulasi-${row.id}.csv`
  link.click()
  URL.revokeObjectURL(url)
}

const filterCls =
  'rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-200'
const labelCls = 'mb-1.5 block text-sm font-semibold text-slate-700'
const sel = 'px-4 py-3.5'

export default function HasilSimulasiPengguna() {
  const [data, setData] = useState([])
  const [status, setStatus] = useState('Memuat riwayat...')
  const [modul, setModul] = useState('')
  const [tanggal, setTanggal] = useState('')
  const [halaman, setHalaman] = useState(1)
  const { t, bahasa } = useBahasa()
  lokal = bahasa === 'en' ? 'en-US' : 'id-ID'
  tr = t

  useEffect(() => {
    async function muat() {
      try {
        const response = await fetch(`${API_RIWAYAT}/saya`, { headers: headerLogin() })
        const hasil = await response.json()
        if (!response.ok) throw new Error(hasil.message)
        setData(hasil)
        setStatus('')
      } catch (error) {
        console.error(error)
        setStatus('Riwayat gagal dimuat.')
      }
    }
    muat()
  }, [])

  const daftarModul = [...new Set(data.map((d) => d.modul))]
  const tersaring = data.filter(
    (d) => (!modul || d.modul === modul) && (!tanggal || kunciTanggal(d.waktu) === tanggal),
  )
  const adaFilter = Boolean(modul || tanggal)
  const tampil = tersaring.slice((halaman - 1) * PER_HALAMAN, halaman * PER_HALAMAN)

  const saring = (setter) => (e) => {
    setter(e.target.value)
    setHalaman(1)
  }

  const resetFilter = () => {
    setModul('')
    setTanggal('')
    setHalaman(1)
  }

  return (
    <div className="mx-auto w-full max-w-5xl text-left text-slate-800">
      <header className="rounded-2xl border border-blue-400/20 bg-linear-to-r from-[#0a1f47] to-blue-700 p-6 text-white md:p-8">
        <h1 className="text-2xl font-bold text-white md:text-3xl">{t('Hasil Simulasi')}</h1>
        <p className="mt-2 text-blue-50">{t('Riwayat hasil uji coba milik akun kamu.')}</p>
        <p className="mt-3 border-l-4 border-orange-500 pl-3 text-sm text-blue-100">{t('Gunakan filter untuk mempersempit hasil berdasarkan modul atau tanggal.')}</p>
      </header>

      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <h2 className="mb-5 border-l-4 border-orange-500 pl-3 text-xl font-bold text-blue-950">{t('Riwayat Simulasi')}</h2>

        <div className="mb-5 flex flex-wrap items-end gap-4">
          <label className={labelCls}>
            {t('Modul')}
            <select value={modul} onChange={saring(setModul)} className={`${filterCls} mt-1.5 block min-w-44`}>
              <option value="">{t('Semua modul')}</option>
              {daftarModul.map((m) => (
                <option key={m} value={m}>{t(m)}</option>
              ))}
            </select>
          </label>
          <label className={labelCls}>
            {t('Tanggal')}
            <input type="date" value={tanggal} onChange={saring(setTanggal)} className={`${filterCls} mt-1.5 block`} />
          </label>
          {adaFilter && (
            <button
              type="button"
              onClick={resetFilter}
              className="mb-1.5 cursor-pointer rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >{t('Reset filter')}</button>
          )}
        </div>

        <p className="mb-3 text-sm text-slate-500">
          {t('Menampilkan {a} dari {b} hasil simulasi.', { a: tersaring.length, b: data.length })}
        </p>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-160 text-sm text-slate-700">
            <thead className="bg-blue-950 text-white">
              <tr>
                {['Tanggal/waktu', 'Modul', 'Parameter Utama', 'Hasil', 'Aksi'].map((judul) => (
                  <th key={judul} className="px-4 py-3 text-left font-semibold">{t(judul)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tersaring.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                    {t(status) ||
                      (data.length ? (
                        t('Tidak ada hasil yang cocok dengan filter.')
                      ) : (
                        <>
                          {t('Kamu belum melakukan uji coba.')}{' '}
                          <Link to="/pengguna/uji-coba" className="font-semibold text-blue-700 underline">{t('Mulai uji coba')}</Link>
                        </>
                      ))}
                  </td>
                </tr>
              ) : (
                tampil.map((row) => (
                  <tr key={row.id} className="border-t border-slate-200 hover:bg-slate-50">
                    <td className={`${sel} whitespace-nowrap`}>{formatWaktu(row.waktu)}</td>
                    <td className={sel}>{t(row.modul)}</td>
                    <td className={sel}>
                      <span className="block font-semibold text-blue-950">{row.jenis}</span>
                      <span className="block whitespace-nowrap">a = {format(row.a)}, n = {format(row.n, 3)}</span>
                      <span className="block whitespace-nowrap">P = {format(row.pc, 1)} {row.satuan}</span>
                    </td>
                    <td className={`${sel} whitespace-nowrap`}>{t('Laju bakar')} {format(row.hasil)} mm/s</td>
                    <td className={sel}>
                      <button
                        type="button"
                        onClick={() => unduhCSV(row)}
                        className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-orange-500 px-4 py-2 text-xs font-semibold whitespace-nowrap text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600"
                      >
                        <span aria-hidden="true">↓</span>
                        {t('Unduh CSV')}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <Paginasi halaman={halaman} totalData={tersaring.length} onGanti={setHalaman} />
      </section>
    </div>
  )
}