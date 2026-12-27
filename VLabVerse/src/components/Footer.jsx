
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined'
import WhatsAppIcon from '@mui/icons-material/WhatsApp'
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined'
import InstagramIcon from '@mui/icons-material/Instagram'
import YouTubeIcon from '@mui/icons-material/YouTube'
import FacebookIcon from '@mui/icons-material/Facebook'

import { useBahasa } from '../i18n/BahasaContext.jsx'

const navigasi = [
  { label: 'Beranda', href: '/' },
  { label: 'Fitur', href: '/#fitur' },
  { label: 'Cara Kerja', href: '/#cara-kerja' },
  { label: 'Mulai Uji Coba', href: '/uji-coba' },
  { label: 'Masuk', href: '/login' },
]

function buatLinkSosial(value, platform) {
  if (!value) return '#kontak'

  const url = value.trim()

  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }

  if (platform === 'instagram') {
    return `https://instagram.com/${url.replace(/^@/, '')}`
  }

  if (platform === 'youtube') {
    return `https://youtube.com/${url.replace(/^@/, '')}`
  }

  if (platform === 'facebook') {
    return `https://facebook.com/${url}`
  }

  return url
}

function buatLinkWhatsApp(nomor) {
  if (!nomor) return '#kontak'

  let angka = nomor.replace(/\D/g, '')

  if (angka.startsWith('0')) {
    angka = `62${angka.slice(1)}`
  }

  return `https://wa.me/${angka}`
}

export default function Footer({ kontak = {} }) {
  const email = kontak.email?.trim() || ''
  const whatsapp = kontak.whatsapp?.trim() || ''
  const alamat = kontak.alamat?.trim() || ''
  const { t, bahasa } = useBahasa()

  const daftarKontak = [
    {
      Ikon: EmailOutlinedIcon,
      label: 'Email',
      isi: email,
      href: email ? `mailto:${email}` : '#kontak',
    },
    {
      Ikon: WhatsAppIcon,
      label: 'WhatsApp',
      isi: whatsapp,
      href: buatLinkWhatsApp(whatsapp),
    },
    {
      Ikon: LocationOnOutlinedIcon,
      label: 'Alamat',
      isi: alamat,
      href: alamat
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(alamat)}`
        : '#kontak',
    },
  ]

  const daftarMedsos = [
    {
      Ikon: InstagramIcon,
      nama: 'Instagram',
      value: kontak.instagram,
      href: buatLinkSosial(kontak.instagram || '', 'instagram'),
    },
    {
      Ikon: YouTubeIcon,
      nama: 'YouTube',
      value: kontak.youtube,
      href: buatLinkSosial(kontak.youtube || '', 'youtube'),
    },
    {
      Ikon: FacebookIcon,
      nama: 'Facebook',
      value: kontak.facebook,
      href: buatLinkSosial(kontak.facebook || '', 'facebook'),
    },
  ]

  return (
    <footer id="kontak" className="relative overflow-hidden bg-[#eef6ff] text-slate-700">
      <div className="h-1 bg-linear-to-r from-blue-600 via-sky-400 to-orange-500" />

      <div className="absolute -bottom-40 left-1/2 size-[32rem] -translate-x-1/2 rounded-full bg-blue-200/40 blur-3xl" />

      <div className="relative mx-auto grid max-w-6xl gap-10 px-6 py-16 md:grid-cols-12">

        {/* Identitas dan Media Sosial */}
        <div className="md:col-span-5">
          <p className="font-display text-3xl font-bold text-blue-950 uppercase">
            V-Lab<span className="text-blue-600">Verse</span>
          </p>

          <h2 className="mt-4 font-semibold text-blue-950">
            {bahasa === 'en' && kontak.judul_en?.trim()
              ? kontak.judul_en
              : t(kontak.judul || 'Jelajahi Sains Melalui Simulasi')}
          </h2>

          <div className="mt-6 flex gap-3">
            {daftarMedsos
              .filter((item) => item.value?.trim())
              .map(({ Ikon, nama, href }) => (
                <a
                  key={nama}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={nama}
                  title={nama}
                  className="flex size-11 items-center justify-center rounded-full border border-slate-300 bg-white text-blue-800 transition hover:-translate-y-1 hover:border-orange-500 hover:bg-orange-500 hover:text-white"
                >
                  <Ikon fontSize="small" />
                </a>
              ))}
          </div>
        </div>

        {/* Navigasi */}
        <div className="md:col-span-3">
          <h2 className="font-display text-xl font-semibold text-blue-950 uppercase">{t('Navigasi')}</h2>

          <div className="mt-2 h-0.5 w-8 bg-orange-500" />

          <ul className="mt-5 space-y-3 text-sm">
            {navigasi.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="inline-block text-slate-600 transition hover:translate-x-1 hover:text-orange-500"
                >
                  {t(item.label)}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Hubungi Kami */}
        <div className="md:col-span-4">
          <h2 className="font-display text-xl font-semibold text-blue-950 uppercase">{t('Hubungi Kami')}</h2>

          <div className="mt-2 h-0.5 w-8 bg-orange-500" />

          <ul className="mt-5 space-y-3">
            {daftarKontak
              .filter((item) => item.isi)
              .map(({ Ikon, label, isi, href }) => (
                <li key={label}>
                  <a
                    href={href}
                    target={label === 'Email' ? undefined : '_blank'}
                    rel={label === 'Email' ? undefined : 'noopener noreferrer'}
                    className="group flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-3 transition hover:border-sky-400"
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white group-hover:bg-orange-500">
                      <Ikon fontSize="small" />
                    </span>

                    <span className="min-w-0">
                      <span className="block text-xs text-blue-600">
                        {t(label)}
                      </span>
                      <span className="block text-sm break-words text-slate-700">
                        {isi}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
          </ul>
        </div>
      </div>

      {/* Copyright */}
      <p className="relative border-t border-slate-200 px-6 py-5 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} V-LabVerse. {t('Proyek PBL.')}
      </p>
    </footer>
  )
}
