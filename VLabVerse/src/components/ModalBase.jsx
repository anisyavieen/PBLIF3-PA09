import { useEffect } from 'react'

export const inputSx = {
  '& .MuiOutlinedInput-root': { borderRadius: '8px', backgroundColor: '#fff' },
}

export const inputCls = (error) =>
  `w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 ${
    error
      ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
      : 'border-slate-300 focus:border-blue-600 focus:ring-blue-200'
  }`

export function Field({ id, label, error, hint, children }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-slate-700">{label}</label>
      {children}
      {error ? (
        <p role="alert" className="mt-1 text-xs font-medium text-red-600">{error}</p>
      ) : (
        hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>
      )}
    </div>
  )
}

export default function ModalBase({ open, title, onClose, onSave, children }) {
  useEffect(() => {
    if (!open) return
    const tekan = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', tekan)
    return () => window.removeEventListener('keydown', tekan)
  }, [open, onClose])

  if (!open) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave()
  }

  return (
    <div
      className="fixed inset-0 z-90 flex items-center justify-center bg-slate-900/50 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 text-left shadow-xl"
      >
        <h2 className="border-l-4 border-orange-500 pl-3 text-xl font-bold text-blue-950">{title}</h2>
        <form onSubmit={handleSubmit} noValidate>
          <div className="mt-5 flex flex-col gap-4">{children}</div>
          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Batal
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600 focus:ring-2 focus:ring-orange-200 focus:outline-none"
            >
              Simpan perubahan
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}