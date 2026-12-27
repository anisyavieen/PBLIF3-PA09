import { useBahasa } from '../i18n/BahasaContext.jsx'

export default function TombolBahasa() {
  const { bahasa, setBahasa } = useBahasa()

  return (
    <div className="inline-flex w-fit rounded-full border border-slate-300 bg-white p-0.5 text-xs font-semibold">
      {['id', 'en'].map((kode) => (
        <button
          key={kode}
          type="button"
          onClick={() => setBahasa(kode)}
          aria-pressed={bahasa === kode}
          className={`cursor-pointer rounded-full px-3 py-1 ${bahasa === kode ? 'bg-blue-600 text-white' : 'text-slate-600'}`}
        >
          {kode.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
