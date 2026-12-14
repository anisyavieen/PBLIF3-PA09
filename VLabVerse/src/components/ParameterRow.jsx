import EditOutlined from '@mui/icons-material/EditOutlined'
import { batasiDesimal, rapikan } from './AturanParameter'

// Satu baris parameter: nama + satuan + keterangan, input min/default/maks, tombol ubah.
// Semua parameter adalah parameter bawaan yang dipakai rumus, jadi tidak ada tombol hapus.
// errors = hasil validasiBatas(param), contoh { max: 'Maks harus lebih besar dari min' }
// defOtomatis = true -> kolom Default terkunci karena mengikuti nilai jenis propelan pertama
//
// Isian min/default/maks dibatasi mengikuti jumlah desimal parameter (param.dec):
// saat mengetik angka desimal yang berlebih dibuang, saat selesai mengisi angkanya dirapikan.

// Grid dipakai bersama oleh header kolom (di KelolaParameter) dan baris ini
// supaya kolom Min / Default / Maks selalu sejajar.
export const GRID_CLS =
  'grid grid-cols-1 items-center gap-x-4 gap-y-3 md:grid-cols-[minmax(0,1fr)_auto_2.5rem]'
export const NUMS_CLS = 'grid grid-cols-3 gap-3 md:w-72'

const inputCls =
  'w-full rounded-lg border bg-white px-2 py-2 text-center text-sm text-slate-800 outline-none transition focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500'

export default function ParameterRow({ param, errors = {}, defOtomatis = false, onChange, onEdit }) {
  const angka = (label, key) => (
    <div>
      <span className="mb-1 block text-xs font-semibold text-slate-500 md:hidden">{label}</span>
      <input
        type="text"
        inputMode="decimal"
        aria-label={label}
        value={param[key]}
        disabled={key === 'def' && defOtomatis}
        onChange={(e) => onChange(key, batasiDesimal(e.target.value, param.dec))}
        onBlur={(e) => {
          const rapi = rapikan(e.target.value, param.dec)
          if (rapi !== param[key]) onChange(key, rapi)
        }}
        className={`${inputCls} ${
          errors[key]
            ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
            : 'border-slate-300 focus:border-blue-600 focus:ring-blue-200'
        }`}
      />
    </div>
  )

  const pesan = errors.min || errors.def || errors.max

  return (
    <div className="border-t border-slate-200 px-4 py-4 transition hover:bg-slate-50">
      <div className={GRID_CLS}>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 font-semibold text-slate-800">
            {param.name}
            {param.unit && (
              <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-800">
                {param.unit}
              </span>
            )}
          </div>
          {param.desc && <p className="mt-1 text-sm text-slate-500">{param.desc}</p>}
        </div>

        <div className={NUMS_CLS}>
          {angka('Min', 'min')}
          {angka('Default', 'def')}
          {angka('Maks', 'max')}
        </div>

        <div className="flex justify-end md:justify-center">
          <button
            type="button"
            aria-label="Ubah parameter"
            onClick={onEdit}
            className="cursor-pointer rounded-lg border border-slate-300 bg-white p-1.5 text-slate-600 transition hover:border-blue-600 hover:bg-blue-50 hover:text-blue-700"
          >
            <EditOutlined fontSize="small" />
          </button>
        </div>
      </div>

      {pesan && (
        <p role="alert" className="mt-2 text-sm font-medium text-red-600">
          {pesan}
        </p>
      )}
    </div>
  )
}