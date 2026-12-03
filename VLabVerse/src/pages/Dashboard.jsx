const kartu = [
  { ikon: '⌘', label: 'Total Modul', nilai: '—', ket: 'Modul laboratorium' },
  { ikon: '▤', label: 'Data Pengujian', nilai: '—', ket: 'Riwayat pengujian' },
  {
    ikon: '◈',
    label: 'Status Sistem',
    nilai: 'Aktif',
    ket: 'Antarmuka dashboard tersedia',
    warna: 'text-emerald-600',
  },
]

function Dashboard() {
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  return (
    <div className="mx-auto w-full max-w-5xl text-left text-slate-800">
      <section className="rounded-2xl border border-blue-400/20 bg-linear-to-r from-[#0a1f47] to-blue-700 p-6 md:p-8">
        <p className="text-sm font-semibold tracking-widest text-orange-400">
          OVERVIEW
        </p>
        <h1 className="mt-2 text-2xl font-bold text-white md:text-3xl">
          Selamat datang, {user.nama || 'Admin'}!
        </h1>
        <p className="mt-2 max-w-xl text-blue-50">
          Kelola laboratorium virtual dan pantau modul pengujian melalui halaman dashboard ini.
        </p>
      </section>

      <section className="mt-6 grid gap-4 md:grid-cols-3">
        {kartu.map((item) => (
          <article
            key={item.label}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-blue-300"
          >
            <div className="flex size-12 items-center justify-center rounded-xl bg-blue-700 text-xl text-white">
              {item.ikon}
            </div>

            <p className="mt-4 text-sm text-slate-600">{item.label}</p>

            <h2
              className={`mt-1 text-3xl font-bold ${
                item.warna || 'text-blue-950'
              }`}
            >
              {item.nilai}
            </h2>

            <span className="text-sm text-blue-600">{item.ket}</span>
          </article>
        ))}
      </section>

      <section className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <h3 className="text-lg font-bold text-blue-950">V-LabVerse</h3>
          <p className="mt-1 text-slate-600">
            Platform laboratorium virtual untuk mendukung kegiatan pengujian dan eksplorasi sains.
          </p>
        </div>

        <span className="rounded-full bg-orange-500 px-4 py-1.5 text-sm font-semibold text-white">
          Admin Panel
        </span>
      </section>
    </div>
  )
}

export default Dashboard