import { createContext, useContext, useEffect, useState } from 'react'
import { kamus } from './kamus.js'

const BahasaContext = createContext(null)

export function BahasaProvider({ children }) {
  const [bahasa, setBahasa] = useState(() => (localStorage.getItem('bahasa') === 'en' ? 'en' : 'id'))

  useEffect(() => {
    localStorage.setItem('bahasa', bahasa)
    document.documentElement.lang = bahasa
  }, [bahasa])

  const t = (kunci, isian = {}) =>
    Object.entries(isian).reduce(
      (teks, [nama, nilai]) => teks.replace('{' + nama + '}', nilai),
      kamus[bahasa][kunci] ?? kamus.id[kunci] ?? kunci,
    )

  return <BahasaContext.Provider value={{ bahasa, setBahasa, t }}>{children}</BahasaContext.Provider>
}

export const useBahasa = () => useContext(BahasaContext)
