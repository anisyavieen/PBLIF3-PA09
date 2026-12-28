import { useEffect, useState } from 'react'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import rocket from '../assets/roket.jpg'
import WhatshotOutlinedIcon from '@mui/icons-material/WhatshotOutlined'
import AnimationOutlinedIcon from '@mui/icons-material/AnimationOutlined'
import TableChartOutlinedIcon from '@mui/icons-material/TableChartOutlined'
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined'

import { useBahasa } from '../i18n/BahasaContext.jsx'

const API_URL = 'http://localhost:3000/api/landing-page'

const defaultFeatures = [
  {
    judul: 'Perhitungan Laju Bakar',
    keterangan:
      'Menghitung laju bakar propelan dengan model r = a × P^n berdasarkan koefisien a, eksponen n, dan tekanan ruang bakar.',
    judul_en: 'Burn Rate Calculation',
    keterangan_en:
      'Calculates the propellant burn rate with the model r = a × P^n from coefficient a, exponent n, and chamber pressure.',
  },
  {
    judul: 'Animasi Pembakaran',
    keterangan:
      'Menampilkan proses pembakaran propelan pada penampang motor roket melalui animasi yang bergerak sesuai progres simulasi.',
    judul_en: 'Burn Animation',
    keterangan_en:
      'Shows the propellant burning inside a rocket motor cross-section with an animation that follows the simulation progress.',
  },
  {
    judul: 'Hasil Perhitungan',
    keterangan:
      'Menampilkan laju bakar, progres pembakaran, rumus, dan parameter pengujian secara ringkas dan mudah dibaca.',
    judul_en: 'Calculation Results',
    keterangan_en:
      'Presents the burn rate, burn progress, formula, and test parameters in a clear and compact way.',
  },
  {
    judul: 'Ekspor Data CSV',
    keterangan:
      'Mengunduh hasil simulasi dalam format CSV untuk dokumentasi dan analisis lebih lanjut.',
    judul_en: 'CSV Data Export',
    keterangan_en:
      'Downloads the simulation results as a CSV file for documentation and further analysis.',
  },
]

const defaultSteps = [
  {
    judul: 'Atur Tekanan',
    keterangan:
      'Geser slider tekanan ruang bakar (P) sesuai rentang yang ditetapkan. Koefisien a dan eksponen n bernilai tetap.',
    judul_en: 'Set the Pressure',
    keterangan_en:
      'Move the chamber pressure (P) slider within the allowed range. Coefficient a and exponent n are fixed.',
  },
  {
    judul: 'Jalankan Simulasi',
    keterangan:
      'Tekan tombol Jalankan, lalu amati animasi pembakaran propelan beserta progresnya.',
    judul_en: 'Run the Simulation',
    keterangan_en:
      'Press Run, then watch the propellant burn animation and its progress.',
  },
  {
    judul: 'Lihat Hasil',
    keterangan:
      'Setelah pembakaran selesai, hasil laju bakar dan parameter pengujian tampil otomatis.',
    judul_en: 'View the Results',
    keterangan_en:
      'When the burn is complete, the burn rate and test parameters appear automatically.',
  },
  {
    judul: 'Unduh Data',
    keterangan:
      'Unduh hasil dalam format CSV. Pengguna yang masuk juga dapat melihat riwayat uji cobanya.',
    judul_en: 'Download the Data',
    keterangan_en:
      'Download the results as CSV. Signed-in users can also view their test history.',
  },
]

const defaultKontak = {
  judul: 'Jelajahi Sains Melalui Simulasi',
  deskripsi:
    'Laboratorium virtual untuk simulasi laju bakar propelan. Pelajari parameter pengujian, jalankan simulasi, dan pahami hasilnya dengan lebih mudah melalui V-LabVerse.',
  email: '',
  whatsapp: '',
  instagram: '',
  youtube: '',
  facebook: '',
  alamat: '',
}

export default function LandingPage() {
  const { t, bahasa } = useBahasa()
  // pakai isian Inggris dari admin kalau ada
  const pilih = (id, en) => (bahasa === 'en' && en?.trim() ? en : t(id))
  const [konten, setKonten] = useState({
    hero: {
      judul: 'V-LabVerse',
      deskripsi:
        'Platform lab virtual untuk simulasi sains dan laju bakar roket.',
      gambar: '',
    },
    fitur: defaultFeatures,
    langkah: defaultSteps,
    kontak: defaultKontak,
  })

  useEffect(() => {
    async function ambilKonten() {
      try {
        const response = await fetch(API_URL)

        if (!response.ok) {
          throw new Error('Gagal mengambil konten landing page.')
        }

        const rows = await response.json()

        const hero = rows.find(
          (item) => item.section_key === 'hero'
        )

        const dataKontak = rows.find(
          (item) => item.section_key === 'kontak'
        )

        let kontakAdmin = {}

        try {
          kontakAdmin = JSON.parse(dataKontak?.description || '{}')
        } catch {
          kontakAdmin = {}
        }

        const fitur = defaultFeatures.map((item, index) => {
          const row = rows.find(
            (data) => data.section_key === `fitur_${index + 1}`
          )

          return {
            judul: row?.title || item.judul,
            keterangan: row?.description || item.keterangan,
            judul_en: row?.title_en || item.judul_en,
            keterangan_en: row?.description_en || item.keterangan_en,
          }
        })

        const langkah = defaultSteps.map((item, index) => {
          const row = rows.find(
            (data) => data.section_key === `langkah_${index + 1}`
          )

          return {
            judul: row?.title || item.judul,
            keterangan: row?.description || item.keterangan,
            judul_en: row?.title_en || item.judul_en,
            keterangan_en: row?.description_en || item.keterangan_en,
          }
        })

        setKonten({
          hero: {
            judul: hero?.title || 'V-LabVerse',
            deskripsi:
              hero?.description ||
              'Platform lab virtual untuk simulasi sains dan laju bakar roket.',
            gambar: hero?.image_url || '',
            judul_en: hero?.title_en,
            deskripsi_en: hero?.description_en,
          },
          fitur,
          langkah,
          kontak: {
            ...defaultKontak,
            ...kontakAdmin,
          },
        })
      } catch (error) {
        console.error('Gagal mengambil konten:', error)
      }
    }

    ambilKonten()
  }, [])

  const gambarHero = konten.hero.gambar
    ? konten.hero.gambar.startsWith('http')
      ? konten.hero.gambar
      : `http://localhost:3000${konten.hero.gambar}`
    : rocket

  const ikon = [
    WhatshotOutlinedIcon,
    AnimationOutlinedIcon,
    TableChartOutlinedIcon,
    FileDownloadOutlinedIcon,
  ]

  const bintang = Array.from({ length: 60 }, (_, i) => ({
    left: `${(i * 37) % 100}%`,
    top: `${(i * 53) % 90}%`,
    opacity: 0.25 + (i % 4) * 0.2,
  }))

  return (
    <div className="min-h-screen bg-white font-sans text-slate-700">
      <Navbar />

      {/* Hero */}
      <section
        id="home"
        className="relative flex min-h-[640px] items-center overflow-hidden bg-linear-to-br from-[#ffffff] via-[#eef6ff] to-[#dceeff]"
      >
        {bintang.map((posisi, i) => (
          <span
            key={i}
            className="absolute size-0.5 rounded-full bg-blue-400"
            style={posisi}
          />
        ))}

        <div className="absolute top-[-60px] right-[8%] size-[1500px] rounded-full bg-blue-300/20 blur-3xl" />

        {/* Lengkungan planet - tetap dipertahankan */}
        <div className="absolute top-[84%] left-1/2 h-[900px] w-[220%] -translate-x-1/2 rounded-[50%] border-t-2 border-sky-300 bg-linear-to-b from-blue-100 to-white to-30% shadow-[0_-20px_70px_rgba(56,189,248,0.25)]" />

        <div className="relative mx-auto grid w-full max-w-6xl items-center gap-10 px-6 pt-16 pb-32 md:grid-cols-2">
          <div>
            <h1 className="font-display text-5xl leading-none font-bold tracking-tight text-blue-900 uppercase sm:text-6xl lg:text-7xl">
              {pilih(konten.hero.judul, konten.hero.judul_en).replaceAll('-', '\u2011')}
            </h1>

            <div className="mt-5 h-1 w-20 rounded-full bg-orange-500" />

            <p className="max-w-2xl text-lg leading-relaxed text-slate-600">
              {pilih(konten.hero.deskripsi, konten.hero.deskripsi_en)}
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <a
                href="/uji-coba"
                className="rounded-md bg-orange-500 px-8 py-3.5 font-display text-lg font-semibold text-white uppercase shadow-lg shadow-orange-500/30 transition hover:-translate-y-0.5 hover:bg-orange-600"
              >{t('Mulai Uji Coba')}</a>
            </div>
          </div>

          <img
            src={gambarHero}
            alt={t('Ilustrasi roket V-LabVerse')}
            className="mx-auto aspect-square w-full max-w-md animate-melayang object-cover [mask-image:radial-gradient(closest-side,black_65%,transparent)]"
          />
        </div>
      </section>

      
{/* Fitur Utama */}
<section
  id="fitur"
  className="mx-auto max-w-6xl scroll-mt-20 px-6 py-20"
>
  <h2 className="font-display text-4xl font-bold text-blue-950 uppercase">{t('Fitur Utama')}</h2>

  <p className="mt-3 max-w-xl leading-relaxed text-slate-600">{t('Fitur yang membantu proses simulasi laju bakar roket menjadi lebih mudah dan terstruktur.')}</p>

  <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
    {konten.fitur.map((item, index) => {
      const Ikon = ikon[index]

      return (
        <article
          key={index}
          className="group flex flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-2 hover:border-sky-400 hover:shadow-[0_0_30px_rgba(56,189,248,0.25)]"
        >
          {/* Icon */}
          <div className="mb-5 flex size-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 transition-all duration-300 group-hover:scale-110 group-hover:bg-blue-100 group-hover:text-orange-500">
            <Ikon sx={{ fontSize: 32 }} />
          </div>

          {/* Judul */}
          <h3 className="font-display text-2xl leading-tight font-semibold text-slate-800">
            {pilih(item.judul, item.judul_en)}
          </h3>

          {/* Garis dekorasi */}
          <div className="mt-3 h-0.5 w-10 bg-sky-500 transition-all duration-300 group-hover:w-20 group-hover:bg-orange-500" />

          {/* Deskripsi */}
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            {pilih(item.keterangan, item.keterangan_en)}
          </p>
        </article>
      )
    })}
  </div>
</section>

      {/* Cara Kerja */}
      <section
        id="cara-kerja"
        className="scroll-mt-16 bg-linear-to-b from-[#eef6ff] to-[#e4f1ff] py-20"
      >
        <div className="mx-auto grid max-w-6xl gap-12 px-6 md:grid-cols-2">
          <div className="self-start">
            <h2 className="font-display text-4xl font-bold text-blue-950 uppercase">{t('Bagaimana Cara Kerjanya?')}</h2>

            <div className="mt-4 h-1 w-20 rounded-full bg-orange-500" />

            <p className="mt-5 max-w-md leading-relaxed text-slate-600">{t('Ikuti langkah sederhana untuk menjalankan simulasi laju bakar roket di V-LabVerse.')}</p>
          </div>

          <ol className="space-y-5 border-l-2 border-sky-300 pl-10">
            {konten.langkah.map((item, index) => (
              <li
                key={index}
                className="relative rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-sky-400 hover:translate-x-2"
              >
                <div className="absolute top-5 -left-[63px] flex size-11 items-center justify-center rounded-full bg-blue-600 font-display text-lg font-bold text-white ring-4 ring-[#eaf4ff]">
                  {String(index + 1).padStart(2, '0')}
                </div>

                <h3 className="font-display text-2xl font-semibold text-slate-800">
                  {pilih(item.judul, item.judul_en)}
                </h3>

                <p className="mt-1 text-base leading-relaxed text-slate-600">
                  {pilih(item.keterangan, item.keterangan_en)}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Footer kontak={konten.kontak} />
    </div>
  )
}