import { useEffect, useState } from 'react'
import { API_RIWAYAT, headerLogin } from '../components/RiwayatSimulasi.jsx'
import Paginasi, { PER_HALAMAN } from '../components/Paginasi.jsx'

const pad = (x) => String(x).padStart(2, '0')

const formatWaktu = (iso) => {
  const d = new Date(iso)
  const tanggal = d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
  return `${tanggal}, ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const format = (v, desimal = 2) =>
  Number(v).toLocaleString('id-ID', { minimumFractionDigits: desimal, maximumFractionDigits: desimal })

const kunciTanggal = (iso) => {
  const d = new Date(iso)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const isLogin = (row) => Boolean(row.role || row.user_id)
const namaPengguna = (row) => (isLogin(row) ? row.nama || row.email || 'Pengguna' : 'Pengunjung')

const unduhCSV = (row) => {
  const isi = [
    ['Tanggal/waktu', formatWaktu(row.waktu)],
    ['Pengguna', namaPengguna(row)],
    ['Email', row.email || '-'],
    ['Modul', row.modul],
    ['Jenis propelan', row.jenis],
    ['a', row.a],
    ['n', row.n],
    [`P (${row.satuan})`, row.pc],
    ['Laju bakar (mm/s)', row.hasil],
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

export default function HasilSimulasi() {
  const [data, setData] = useState([])
  const [status, setStatus] = useState('Memuat riwayat...')
  const [modul, setModul] = useState('')
  const [tanggal, setTanggal] = useState('')
  const [jenisPengguna, setJenisPengguna] = useState('')
  const [halaman, setHalaman] = useState(1)

  useEffect(() => {
    async function muat() {
      try {
        const response = await fetch(API_RIWAYAT, { headers: headerLogin() })
        const hasil = await response.json()
        if (!response.ok) throw new Error(hasil.message)
        setData(hasil)
        setStatus('')
      } catch (error) {
        setStatus(`Riwayat gagal dimuat. ${error.message}`)
      }
    }
    muat()
  }, [])

  const daftarModul = [...new Set(data.map((d) => d.modul))]
  const tersaring = data.filter(
    (d) =>
      (!modul || d.modul === modul) &&
      (!tanggal || kunciTanggal(d.waktu) === tanggal) &&
      (!jenisPengguna || (jenisPengguna === 'login') === isLogin(d)),
  )
  const adaFilter = Boolean(modul || tanggal || jenisPengguna)
  const tampil = tersaring.slice((halaman - 1) * PER_HALAMAN, halaman * PER_HALAMAN)

  const saring = (setter) => (e) => {
    setter(e.target.value)
    setHalaman(1)
  }

  const resetFilter = () => {
    setModul('')
    setTanggal('')
    setJenisPengguna('')
    setHalaman(1)
  }

  return (
    <main className="mx-auto w-full max-w-5xl text-left text-slate-800">
      <header className="rounded-2xl border border-blue-400/20 bg-linear-to-r from-[#0a1f47] to-blue-700 p-6 text-white md:p-8">
        <h1 className="text-2xl font-bold text-white md:text-3xl">Hasil Simulasi</h1>
        <p className="mt-2 text-blue-50">
          Hasil simulasi dari pengunjung dan penguji dapat dilihat di sini.
        </p>
        <p className="mt-3 border-l-4 border-orange-500 pl-3 text-sm text-blue-100">
          Gunakan filter untuk mempersempit hasil berdasarkan modul, tanggal, atau jenis pengguna.
        </p>
      </header>

      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <h2 className="mb-5 border-l-4 border-orange-500 pl-3 text-xl font-bold text-blue-950">
          Riwayat Simulasi
        </h2>

        <div className="mb-5 flex flex-wrap items-end gap-4">
          <label className={labelCls}>
            Modul
            <select value={modul} onChange={saring(setModul)} className={`${filterCls} mt-1.5 block min-w-44`}>
              <option value="">Semua modul</option>
              {daftarModul.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </label>
          <label className={labelCls}>
            Tanggal
            <input type="date" value={tanggal} onChange={saring(setTanggal)} className={`${filterCls} mt-1.5 block`} />
          </label>
          <label className={labelCls}>
            Pengguna
            <select value={jenisPengguna} onChange={saring(setJenisPengguna)} className={`${filterCls} mt-1.5 block min-w-44`}>
              <option value="">Semua pengguna</option>
              <option value="login">Penguji</option>
              <option value="tamu">Pengunjung</option>
            </select>
          </label>
          {adaFilter && (
            <button
              type="button"
              onClick={resetFilter}
              className="mb-1.5 cursor-pointer rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              Reset filter
            </button>
          )}
        </div>

        <p className="mb-3 text-sm text-slate-500">
          Menampilkan {tersaring.length} dari {data.length} hasil simulasi.
        </p>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-190 text-sm text-slate-700">
            <thead className="bg-blue-950 text-white">
              <tr>
                {['Tanggal/waktu', 'Pengguna', 'Modul', 'Parameter Utama', 'Hasil', 'Aksi'].map((judul) => (
                  <th key={judul} className="px-4 py-3 text-left font-semibold">{judul}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tersaring.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    {status || (data.length ? 'Tidak ada hasil yang cocok dengan filter.' : 'Belum ada hasil simulasi.')}
                  </td>
                </tr>
              ) : (
                tampil.map((row) => (
                  <tr key={row.id} className="border-t border-slate-200 hover:bg-slate-50">
                    <td className={`${sel} whitespace-nowrap`}>{formatWaktu(row.waktu)}</td>
                    <td className={sel}>
                      {isLogin(row) ? (
                        <>
                          <span className="block font-semibold text-slate-800">{namaPengguna(row)}</span>
                          <span className="block text-xs break-all text-slate-500">{row.email}</span>
                        </>
                      ) : (
                        <span className="inline-flex rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                          Pengunjung
                        </span>
                      )}
                    </td>
                    <td className={sel}>{row.modul}</td>
                    <td className={sel}>
                      <span className="block font-semibold text-blue-950">{row.jenis}</span>
                      <span className="block whitespace-nowrap">a = {format(row.a)}, n = {format(row.n, 3)}</span>
                      <span className="block whitespace-nowrap">P = {format(row.pc, 1)} {row.satuan}</span>
                    </td>
                    <td className={`${sel} whitespace-nowrap`}>Laju bakar {format(row.hasil)} mm/s</td>
                    <td className={sel}>
                      <button
                        type="button"
                        onClick={() => unduhCSV(row)}
                        className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-orange-500 px-4 py-2 text-xs font-semibold whitespace-nowrap text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600"
                      >
                        <span aria-hidden="true">↓</span>
                        Unduh CSV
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
    </main>
  )
}