
import { useState } from 'react'
import { useBahasa } from '../i18n/BahasaContext.jsx'
import TombolBahasa from './TombolBahasa.jsx'


function FlaskIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="text-orange-500">
      <path d="M9 3h6" />
      <path d="M10 3v6.2L4.6 18.1A2 2 0 0 0 6.3 21h11.4a2 2 0 0 0 1.7-2.9L14 9.2V3" />
      <path d="M7.5 15h9" />
    </svg>
  )
}

const menu = [
  { label: 'nav.beranda', href: '/' },
  { label: 'nav.fitur', href: '/#fitur' },
  { label: 'nav.cara', href: '/#cara-kerja' },
  { label: 'nav.kontak', href: '/#kontak' },
]

export default function Navbar() {
  const [buka, setBuka] = useState(false)
  const { t } = useBahasa()

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <a href="/" className="flex items-center gap-2 font-display text-2xl font-bold text-blue-950 uppercase">
          <FlaskIcon />
          <span>V-Lab<span className="text-blue-600">Verse</span></span>
        </a>

        <div className="hidden items-center gap-8 md:flex">
          {menu.map((item) => (
            <a key={item.href} href={item.href} className="border-b-2 border-transparent py-1 text-sm font-medium text-slate-700 transition hover:border-orange-500 hover:text-blue-800">
              {t(item.label)}
            </a>
          ))}

          <TombolBahasa />

          <a href="/login" className="rounded-md bg-orange-500 px-5 py-2 text-sm font-semibold text-white transition hover:bg-orange-600">
            {t('nav.masuk')}
          </a>
        </div>

        <button type="button" onClick={() => setBuka(!buka)} aria-expanded={buka} aria-label={t('nav.menu')} className="cursor-pointer text-2xl text-blue-950 md:hidden">
          {buka ? '✕' : '☰'}
        </button>
      </nav>

      {buka && (
        <div className="flex flex-col gap-4 border-t border-slate-200 bg-white px-6 py-5 md:hidden">
          {[...menu, { label: 'nav.masuk', href: '/login' }].map((item) => (
            <a key={item.href} href={item.href} onClick={() => setBuka(false)} className="font-medium text-slate-700">
              {t(item.label)}
            </a>
          ))}
          <TombolBahasa />
        </div>
      )}
    </header>
  )
}
