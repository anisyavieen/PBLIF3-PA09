import { useMemo, useState } from 'react'

/* =====================================================================
   Sumber data sementara (testing) — nanti diganti API backend.
   Format satu data hasil simulasi (ditulis oleh RiwayatSimulasi.jsx):
   { id, waktu (ISO string), modul, jenis, a, n, rho, pc, ab, wb, hasil,
     pengguna: { id, nama, email, role } | null }
   Data lama yang belum punya field "pengguna" dianggap "Tanpa login".
   ===================================================================== */
const STORAGE_KEY = 'vlab_hasil_simulasi'

function muatData() {
  try {
    const d = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    return Array.isArray(d) ? d : []
  } catch {
    return [] // TODO: ganti dengan fetch ke API backend
  }
}

/* ---------- Format ---------- */
const pad = (x) => String(x).padStart(2, '0')

const formatWaktu = (iso) => {
  const d = new Date(iso)
  const tanggal = d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
  return `${tanggal}, ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const formatAngka = (v, desimal = 2) =>
  Number(v).toLocaleString('id-ID', { minimumFractionDigits: desimal, maximumFractionDigits: desimal })

// yyyy-mm-dd (waktu lokal) supaya bisa dibandingkan dengan nilai <input type="date">
const kunciTanggal = (iso) => {
  const d = new Date(iso)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const namaPengguna = (p) => (p ? p.nama || p.email || 'Pengguna' : 'Tanpa login')

/* ---------- Unduh CSV ---------- */
const unduhCSV = (row) => {
  const header = ['Tanggal/waktu', 'Pengguna', 'Email', 'Modul', 'Jenis propelan', 'a', 'n', 'rho (kg/m3)', 'Pc (MPa)', 'Ab (cm2)', 'Wb (mm)', 'Laju bakar (mm/s)']
  const isi = [
    formatWaktu(row.waktu),
    namaPengguna(row.pengguna),
    row.pengguna?.email || '-',
    row.modul, row.jenis, row.a, row.n, row.rho, row.pc, row.ab, row.wb, row.hasil,
  ]
  const csv = [header, isi].map((r) => r.map((c) => `"${c}"`).join(',')).join('\n')
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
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

/* =====================================================================
   Halaman
   Route: /dashboard/riwayat
   ===================================================================== */
export default function HasilSimulasi() {
  const [data] = useState(muatData)
  const [modul, setModul] = useState('')
  const [tanggal, setTanggal] = useState('')
  const [jenisPengguna, setJenisPengguna] = useState('') // '' | 'login' | 'tamu'

  const daftarModul = useMemo(() => [...new Set(data.map((d) => d.modul))], [data])

  // Terbaru di atas, lalu disaring sesuai filter
  const tersaring = useMemo(
    () =>
      [...data]
        .sort((x, y) => new Date(y.waktu) - new Date(x.waktu))
        .filter(
          (d) =>
            (!modul || d.modul === modul) &&
            (!tanggal || kunciTanggal(d.waktu) === tanggal) &&
            (!jenisPengguna || (jenisPengguna === 'login' ? Boolean(d.pengguna) : !d.pengguna)),
        ),
    [data, modul, tanggal, jenisPengguna],
  )

  const adaFilter = Boolean(modul || tanggal || jenisPengguna)

  const resetFilter = () => {
    setModul('')
    setTanggal('')
    setJenisPengguna('')
  }

  return (
    <main className="mx-auto w-full max-w-5xl text-left text-slate-800">
      <header className="rounded-2xl border border-blue-400/20 bg-linear-to-r from-[#0a1f47] to-blue-700 p-6 text-white md:p-8">
        <h1 className="text-2xl font-bold text-white md:text-3xl">Hasil Simulasi</h1>

        <p className="mt-2 text-blue-50">
          Hasil tiap simulasi yang dijalankan pengguna umum, baik yang sudah
          login maupun tanpa login, dapat dilihat di sini.
        </p>

        <p className="mt-3 border-l-4 border-orange-500 pl-3 text-sm text-blue-100">
          Gunakan filter untuk mempersempit hasil berdasarkan modul, tanggal,
          atau jenis pengguna.
        </p>
      </header>

      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <h2 className="mb-5 border-l-4 border-orange-500 pl-3 text-xl font-bold text-blue-950">
          Riwayat Simulasi
        </h2>

        {/* Filter */}
        <div className="mb-5 flex flex-wrap items-end gap-4">
          <div>
            <label htmlFor="filter-modul" className={labelCls}>Modul</label>
            <select
              id="filter-modul"
              value={modul}
              onChange={(e) => setModul(e.target.value)}
              className={`${filterCls} min-w-44 cursor-pointer`}
            >
              <option value="">Semua modul</option>
              {daftarModul.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-tanggal" className={labelCls}>Tanggal</label>
            <input
              id="filter-tanggal"
              type="date"
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
              className={filterCls}
            />
          </div>

          <div>
            <label htmlFor="filter-pengguna" className={labelCls}>Pengguna</label>
            <select
              id="filter-pengguna"
              value={jenisPengguna}
              onChange={(e) => setJenisPengguna(e.target.value)}
              className={`${filterCls} min-w-44 cursor-pointer`}
            >
              <option value="">Semua pengguna</option>
              <option value="login">Sudah login</option>
              <option value="tamu">Tanpa login</option>
            </select>
          </div>

          {adaFilter && (
            <button
              type="button"
              onClick={resetFilter}
              className="cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Reset filter
            </button>
          )}
        </div>

        <p className="mb-3 text-sm text-slate-500">
          Menampilkan {tersaring.length} dari {data.length} hasil simulasi.
        </p>

        {/* Tabel */}
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-190 text-sm text-slate-700">
            <thead className="bg-blue-950 text-white">
              <tr>
                <th className="px-4 py-3 text-left font-semibold">Tanggal/waktu</th>
                <th className="px-4 py-3 text-left font-semibold">Pengguna</th>
                <th className="px-4 py-3 text-left font-semibold">Modul</th>
                <th className="px-4 py-3 text-left font-semibold">Parameter Utama</th>
                <th className="px-4 py-3 text-left font-semibold">Hasil</th>
                <th className="px-4 py-3 text-center font-semibold">Aksi</th>
              </tr>
            </thead>

            <tbody>
              {tersaring.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    {data.length === 0
                      ? 'Belum ada hasil simulasi.'
                      : 'Tidak ada hasil yang cocok dengan filter.'}
                  </td>
                </tr>
              ) : (
                tersaring.map((row) => (
                  <tr key={row.id} className="border-t border-slate-200 transition hover:bg-slate-50">
                    <td className={`${sel} whitespace-nowrap`}>{formatWaktu(row.waktu)}</td>

                    <td className={sel}>
                      {row.pengguna ? (
                        <>
                          <span className="block font-semibold text-slate-800">
                            {namaPengguna(row.pengguna)}
                          </span>
                          {row.pengguna.email && (
                            <span className="block text-xs break-all text-slate-500">
                              {row.pengguna.email}
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="inline-flex rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                          Tanpa login
                        </span>
                      )}
                    </td>

                    <td className={sel}>{row.modul}</td>

                    <td className={sel}>
                      {row.jenis} a={formatAngka(row.a)} Pc={formatAngka(row.pc, 1)} MPa
                    </td>

                    <td className={sel}>Laju bakar {formatAngka(row.hasil, 1)} mm/s</td>

                    <td className={`${sel} text-center`}>
                      <button
                        type="button"
                        onClick={() => unduhCSV(row)}
                        className="cursor-pointer rounded-lg border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-700 transition hover:border-orange-400 hover:bg-orange-100"
                      >
                        Lihat CSV
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  )
}