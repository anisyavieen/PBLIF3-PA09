import { useEffect, useRef, useState } from 'react' // BARU: tambah useRef
import Navbar from '../components/Navbar.jsx'
import { useBahasa } from '../i18n/BahasaContext.jsx'

import { simpanHasilSimulasi } from '../components/RiwayatSimulasi.jsx' // BARU
import PopUpHasilSimulasi from "../components/PopUpHasilSimulasi";
import AnimasiPembakaran from '../components/AnimasiPembakaran.jsx'


const DEFAULTS = {
  propellant: 'APCP',
  coefficient: 0.31,
  exponent: 0.5,
  density: 1750,
  pressure: 69,
  area: 100,
  web: 12.5,
}

const API_PARAMETER = 'http://localhost:3000/api/parameter'

// Rentang cadangan slider tekanan (Bar) kalau API belum memberi batas
const RENTANG_CADANGAN = { min: 10, max: 200 }

// Animasi dibuat 2x lebih lambat dari waktu fisik supaya mudah diamati
const SKALA_ANIMASI = 2

// Mengolah respons API { groups: [{ params: [{ kode, min, def, max, unit }] }] }
// menjadi batas slider (min/maks), nilai default, dan satuan per kode parameter.
function olahDataParameter(data) {
  const batas = {}
  const nilaiDefault = {}
  const satuan = {}
  const angka = (value) => Number(String(value).replace(',', '.'))

  ;(data?.groups || []).forEach((group) => {
    ;(group.params || []).forEach((p) => {
      if (!p.kode) return

      const kode =
        String(p.kode).toLowerCase() === 'p' ? 'pc' : String(p.kode).toLowerCase()
      const min = angka(p.min)
      const max = angka(p.max)
      const def = angka(p.def)

      if (Number.isFinite(min) && Number.isFinite(max)) {
        batas[kode] = { min, max }
      }
      if (Number.isFinite(def)) {
        nilaiDefault[kode] = def
      }
      satuan[kode] = p.unit || ''
    })
  })

  return { batas, nilaiDefault, satuan }
}

// Cadangan kalau API gagal; isinya sama dengan tabel propelan_parameter
const PARAMETER_DUMMY = {
  groups: [
    {
      params: [
        { kode: 'a', min: '0,10', def: '0,31', max: '5,00', unit: '' },
        { kode: 'n', min: '0,000', def: '0,500', max: '1,000', unit: '' },
        { kode: 'pc', min: '10,0', def: '69,0', max: '200,0', unit: 'Bar' },
      ],
    },
  ],
}

async function muatParameter() {
  try {
    const response = await fetch(API_PARAMETER)
    if (!response.ok) return olahDataParameter(PARAMETER_DUMMY)
    return olahDataParameter(await response.json())
  } catch (error) {
    console.error('Gagal memuat parameter, memakai data dummy:', error)
    return olahDataParameter(PARAMETER_DUMMY)
  }
}



export default function UjiCoba({ embedded = false }) {
  const { t, bahasa } = useBahasa()
  const format = (number, digits = 2) =>
    number.toLocaleString(bahasa === 'en' ? 'en-US' : 'id-ID', {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    })

  const [params, setParams] = useState(DEFAULTS)
  const [running, setRunning] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [dataParameter, setDataParameter] = useState({ batas: {}, nilaiDefault: {}, satuan: {} })
  const [modules, setModules] = useState([])
  const [selectedModule, setSelectedModule] = useState('')
  const [showResult, setShowResult] = useState(false)

  const [showPopup, setShowPopup] = useState(false)

  // penanda supaya satu simulasi hanya tersimpan satu kali ke riwayat
  const sudahDisimpan = useRef(false)

  // Model sederhana: r = a × P^n.
  // Koefisien harus sesuai satuan dan model propelan yang digunakan.
  const burnRate =
    params.coefficient * Math.pow(params.pressure, params.exponent)

  // visualTime = waktu pembakaran fisik. elapsed = waktu animasi (lebih lambat).
  const visualTime = elapsed / SKALA_ANIMASI
  const consumed = Math.min(params.web, burnRate * visualTime)
  const remaining = Math.max(0, params.web - consumed)
  const progress = params.web > 0 ? consumed / params.web : 0
  const batas = dataParameter.batas
  const satuanP = dataParameter.satuan.pc || 'Bar'

  const ambilBatas = (kode, jenis) =>
    batas[kode]?.[jenis] ?? RENTANG_CADANGAN[jenis]

  useEffect(() => {
    if (!running) return undefined

    const timer = window.setInterval(() => {
      setElapsed((previous) => {
        const next = previous + 0.1
        if (next / SKALA_ANIMASI * burnRate >= params.web) {
          window.clearInterval(timer)
          setRunning(false)
          return (params.web / burnRate) * SKALA_ANIMASI
        }
        return next
      })
    }, 100)

    return () => window.clearInterval(timer)
  }, [running, burnRate, params.web])

  useEffect(() => {
    async function loadModules() {
      try {
        const response = await fetch('http://localhost:3000/api/modul')
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Gagal mengambil data modul.')
        }

        const activeModules = data.filter((item) => {
          const status = item.status

          return (
            status === true ||
            status === 1 ||
            ['aktif', 'active'].includes(String(status).toLowerCase())
          )
        })

        setModules(activeModules)

        const defaultModule =
          activeModules.find(
            (item) =>
              (item.nama ?? item.name ?? '').toLowerCase() === 'laju bakar'
          ) || activeModules[0]

        setSelectedModule(
          defaultModule ? String(defaultModule.id ?? defaultModule._id) : ''
        )
      } catch (error) {
        console.error('Gagal memuat modul:', error)
      }
    }

    loadModules()
  }, [])      

  // Ambil batas & nilai default dari API (sama dengan halaman Kelola Parameter)
  useEffect(() => {
    let aktif = true

    const perbaruiData = async () => {
      const baru = await muatParameter()
      if (!aktif) return

      // objek tidak diganti kalau isinya sama, supaya slider tidak ter-reset
      setDataParameter((previous) =>
        JSON.stringify(previous) === JSON.stringify(baru) ? previous : baru
      )
    }

    perbaruiData()

    window.addEventListener('focus', perbaruiData)
    window.addEventListener('vlab-propelan-updated', perbaruiData)

    return () => {
      aktif = false
      window.removeEventListener('focus', perbaruiData)
      window.removeEventListener('vlab-propelan-updated', perbaruiData)
    }
  }, [])

  // Terapkan nilai default dari API ke slider
  useEffect(() => {
    const nilai = dataParameter.nilaiDefault

    if (Object.keys(nilai).length === 0) return

    setParams((previous) => ({
      ...previous,
      coefficient: nilai.a ?? previous.coefficient,
      exponent: nilai.n ?? previous.exponent,
      density: nilai.rho ?? previous.density,
      pressure: nilai.pc ?? previous.pressure,
      area: nilai.ab ?? previous.area,
      web: nilai.wb ?? previous.web,
    }))
  }, [dataParameter])

  // simpan ke riwayat (dibaca halaman admin "Hasil Simulasi")
  // begitu pembakaran selesai sampai propelan habis.
  useEffect(() => {
  const selesai = !running && elapsed > 0 && progress >= 0.999;

  if (!selesai) return;

  // Tampilkan popup secara otomatis
  setShowPopup(true);

  // Simpan hasil hanya satu kali
  if (sudahDisimpan.current) return;

  sudahDisimpan.current = true;

  simpanHasilSimulasi({
    modul: 'Laju Bakar',
    jenis: params.propellant,
    a: params.coefficient,
    n: params.exponent,
    rho: params.density,
    pc: params.pressure,
    ab: params.area,
    wb: params.web,
    hasil: burnRate,
  });
}, [running, elapsed, progress, params, burnRate]);
  function updateParam(name, value) {
    setParams((previous) => ({
      ...previous,
      [name]: Number(value),
    }))
  }

  function startSimulation() {
    if (remaining <= 0) return

    sudahDisimpan.current = false
    setShowResult(false)
    setShowPopup(false)
    setRunning(true)
  }

  function resetSimulation() {
    sudahDisimpan.current = false // BARU
    setRunning(false)
    setElapsed(0)
    setShowResult(false)
    setShowPopup(false);
  }

  const dataHasilSimulasi = {
    koefisien: format(params.coefficient),
    eksponenTekanan: format(params.exponent, 3),
    tekanan: `${format(params.pressure, 1)} ${satuanP}`,
    tebalPropelan: `${format(params.web, 1)} mm`,
    waktuPembakaran: `${format(visualTime, 3)} s`,
    lajuBakar: `${format(burnRate, 2)} mm/s`,
    progresPembakaran: `${format(progress * 100, 1)}%`,
    rumus: `r = ${format(params.coefficient)} × ${format(params.pressure, 1)}^${format(params.exponent, 3)} = ${format(burnRate, 2)} mm/s`,
  }

  const modulTerpilih = modules.find(
    (item) => String(item.id ?? item._id) === selectedModule
  )

  const isModulLajuBakar =
    (modulTerpilih?.nama ?? modulTerpilih?.name ?? '').toLowerCase() ===
    'laju bakar'

  const kartu =
    'rounded-3xl border border-blue-100 bg-white p-6 shadow-xl shadow-blue-200/50 sm:p-8'
  const judulSeksi = 'text-lg font-bold text-blue-950'
  const garisAksen = 'mt-2 mb-5 h-1 w-10 rounded-full bg-orange-500'

  return (
    <div className={`${embedded ? '' : 'min-h-screen bg-linear-to-br from-white via-blue-50 to-blue-100'} font-sans text-sm text-slate-600`}>
      {!embedded && <Navbar />}

      <main className={`mx-auto max-w-4xl space-y-6 ${embedded ? '' : 'px-4 py-8 sm:px-6'}`}>
        <div className="flex justify-center">
          <div className="relative w-64">
            <select
              value={selectedModule}
              onChange={(event) => setSelectedModule(event.target.value)}
              aria-label={t('uji.pilihModul')}
              className="w-full cursor-pointer appearance-none rounded-full border border-blue-200 bg-white py-2.5 pr-11 pl-4 text-sm font-semibold text-blue-950 shadow-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-200"
            >
              {modules.length > 0 ? (
                modules.map((item) => (
                  <option
                    key={item.id ?? item._id}
                    value={String(item.id ?? item._id)}
                  >
                    {t('uji.modul', {
                      nama: (item.nama ?? item.name ?? '').toLowerCase() === 'laju bakar'
                        ? t('uji.lajuBakarNama')
                        : item.nama ?? item.name,
                    })}
                  </option>
                ))
              ) : (
                <option value="" disabled>
                  {t('uji.kosong')}
                </option>
              )}
            </select>

            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-5 -translate-y-1/2 text-blue-950"
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </div>
        </div>

        {isModulLajuBakar ? (
          <>
            <section className={kartu}>
              <h2 className={judulSeksi}>⚙ {t('uji.parameter')}</h2>
              <div className={garisAksen} />
              <div className="space-y-5">
                <NilaiTetap
                  label={t('uji.koef')}
                  display={format(params.coefficient)}
                  description={t('uji.tetap')}
                />

                <NilaiTetap
                  label={t('uji.eksp')}
                  display={format(params.exponent, 3)}
                  description={t('uji.tetap')}
                />
              </div>
            </section>

            <section className={kartu}>
              <h2 className={judulSeksi}>{t('uji.kondisi')}</h2>
              <div className={garisAksen} />

              <div className="space-y-5">
                <Parameter
                  label={t('uji.tekanan')}
                  value={params.pressure}
                  display={`${format(params.pressure, 1)} ${satuanP}`}
                  description={t('uji.tekananKet')}
                  min={ambilBatas('pc', 'min')}
                  max={ambilBatas('pc', 'max')}
                  step="1"
                  onChange={(value) => updateParam('pressure', value)}
                  disabled={running}
                />
              </div>
            </section>

            <div className="flex flex-wrap justify-center gap-3">
              <button
                className="cursor-pointer rounded-full bg-orange-500 px-6 py-3 font-semibold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                onClick={startSimulation}
                disabled={running || remaining <= 0}
              >
                {running ? t('uji.berjalanTombol') : t('uji.jalankan')}
              </button>
              <button
                className="cursor-pointer rounded-full border border-red-300 bg-white px-6 py-3 font-semibold text-red-600 transition hover:bg-red-50"
                onClick={resetSimulation}
              >
                Reset
              </button>
              <button
                className="cursor-pointer rounded-full border border-blue-300 bg-white px-6 py-3 font-semibold text-blue-700 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
                onClick={() => {
                  if (!running && elapsed > 0 && progress >= 0.999) {
                    setShowPopup(true)
                  }
                }}
                disabled={running || progress < 0.999}
              >
                {t('uji.lihat')}
              </button>
            </div>

            <section className={kartu}>
              <h2 className={judulSeksi}>✦ {t('uji.animasi')}</h2>
              <div className={garisAksen} />

              <div className="flex min-h-64 flex-col items-center justify-center overflow-hidden rounded-2xl bg-blue-50/60 px-4 py-6">
                <div className="mb-6 text-xs font-medium text-slate-500">
                  {running
                    ? t('uji.berjalan')
                    : remaining <= 0
                      ? t('uji.selesai')
                      : elapsed > 0
                        ? t('uji.jeda')
                        : t('uji.siap')}
                </div>

              <AnimasiPembakaran progress={progress} running={running} sisa={format(remaining)} />

                <div className="mt-6 flex w-full max-w-xs items-center gap-3 text-xs text-slate-500">
                  <span>0%</span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-blue-100">
                    <div
                      className="h-full bg-linear-to-r from-amber-400 to-red-500 transition-[width] duration-150 ease-linear"
                      style={{ width: `${progress * 100}%` }}
                    />
                  </div>
                  <span>{format(progress * 100, 0)}%</span>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3 sm:gap-5">
                <div className="rounded-2xl border border-blue-100 bg-white p-3 text-center sm:p-4">
                  <h3 className="mb-1.5 text-xs font-semibold text-slate-500 sm:text-sm">{t('uji.waktu')}</h3>
                  <p className="text-base font-bold text-blue-950 tabular-nums sm:text-xl">
                    {format(visualTime, 3)} s
                  </p>
                </div>
                <div className="rounded-2xl border border-blue-100 bg-white p-3 text-center sm:p-4">
                  <h3 className="mb-1.5 text-xs font-semibold text-slate-500 sm:text-sm">{t('uji.sisa')}</h3>
                  <p className="text-base font-bold text-red-600 tabular-nums sm:text-xl">
                    {format(remaining, 2)} mm
                  </p>
                </div>
                <div className="rounded-2xl border border-blue-100 bg-white p-3 text-center sm:p-4">
                  <h3 className="mb-1.5 text-xs font-semibold text-slate-500 sm:text-sm">{t('uji.laju')}</h3>
                  <p className="text-base font-bold text-blue-950 tabular-nums sm:text-xl">
                    {format(burnRate, 2)} mm/s
                  </p>
                </div>
              </div>

              <p className="mt-4 text-center text-xs leading-relaxed text-slate-400">
                {t('uji.catatan', { skala: SKALA_ANIMASI })}
              </p>
            </section>

            {showResult && (
              <section className={`${kartu} leading-8`}>
                <h2 className={judulSeksi}>Hasil Simulasi</h2>
                <div className={garisAksen} />
                <p>Jenis propelan: <strong>{params.propellant}</strong></p>
                <p>Waktu pembakaran: <strong>{format(visualTime, 3)} s</strong></p>
                <p>Propelan tersisa: <strong>{format(remaining, 2)} mm</strong></p>
                <p>Laju bakar model: <strong>{format(burnRate, 2)} mm/s</strong></p>
                <p>Progres pembakaran: <strong>{format(progress * 100, 1)}%</strong></p>
                <button
                  className="mt-4 cursor-pointer rounded-full border border-blue-300 bg-white px-5 py-2 font-semibold text-blue-700 transition hover:bg-blue-50"
                  onClick={() => {
                    const text = [
                      'HASIL SIMULASI V-LABVERSE',
                      `Propelan: ${params.propellant}`,
                      `Waktu: ${format(visualTime, 3)} s`,
                      `Propelan tersisa: ${format(remaining, 2)} mm`,
                      `Laju bakar model: ${format(burnRate, 2)} mm/s`,
                      `Progres: ${format(progress * 100, 1)}%`,
                    ].join('\n')
                    const blob = new Blob([text], { type: 'text/plain' })
                    const url = URL.createObjectURL(blob)
                    const link = document.createElement('a')
                    link.href = url
                    link.download = 'hasil-simulasi.txt'
                    link.click()
                    URL.revokeObjectURL(url)
                  }}
                >
                  Unduh hasil
                </button>
              </section>
            )}

            <PopUpHasilSimulasi
              open={showPopup}
              onClose={() => setShowPopup(false)}
              hasilSimulasi={dataHasilSimulasi}
            />
          </>
        ) : (
          <div className={`${kartu} flex min-h-80 flex-col items-center justify-center text-center`}>
            <h2 className="mb-3 text-2xl font-bold text-blue-950">
              {t('uji.dikembangkan')}
            </h2>
            <p className="text-slate-500">
              {t('uji.nantikan')}
            </p>
          </div>
        )}
      </main>
    </div>
  )
}

function Parameter({
  label,
  value,
  display,
  description,
  min,
  max,
  step,
  onChange,
  disabled,
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-4">
        <label className="font-semibold text-slate-700">{label}</label>
        <span className="rounded-full bg-blue-50 px-3 py-0.5 font-semibold whitespace-nowrap text-blue-800 tabular-nums">
          {display}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        aria-label={label}
        className="block w-full cursor-pointer accent-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
      />
      <p className="mt-1 text-xs leading-relaxed text-slate-400">{description}</p>
    </div>
  )
}

function NilaiTetap({ label, display, description }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-4">
        <span className="font-semibold text-slate-700">{label}</span>
        <span className="rounded-full bg-slate-100 px-3 py-0.5 font-semibold whitespace-nowrap text-slate-700 tabular-nums">
          {display}
        </span>
      </div>
      <p className="text-xs leading-relaxed text-slate-400">{description}</p>
    </div>
  )
}