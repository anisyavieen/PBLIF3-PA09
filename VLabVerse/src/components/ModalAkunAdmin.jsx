import { useEffect, useState } from 'react'
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined'

// Ikon peringatan (segitiga tanda seru), SVG langsung supaya tidak bergantung nama ikon MUI.
function IkonPeringatan() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M10.3 3.9L2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
      <path d="M12 9.5v4" />
      <path d="M12 17h.01" />
    </svg>
  )
}

const labelCls = 'mb-1.5 block text-sm font-semibold text-slate-700'
const inputCls =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 disabled:bg-slate-50'
const batalCls =
  'cursor-pointer rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50'

/**
 * Cangkang popup: latar gelap + kartu putih.
 * Menutup lewat tombol Esc atau klik latar (kecuali sedang menyimpan/menghapus),
 * dan mengunci scroll halaman selama popup terbuka.
 */
function Overlay({ labelId, onClose, terkunci, lebar = 'max-w-lg', children }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && !terkunci) onClose()
    }

    const overflowAwal = document.body.style.overflow

    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflowAwal
    }
  }, [onClose, terkunci])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/60 p-4 transition duration-200 starting:opacity-0 motion-reduce:transition-none"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !terkunci) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelId}
        className={`w-full ${lebar} rounded-2xl bg-white p-6 text-left text-slate-700 shadow-2xl transition duration-200 starting:scale-95 motion-reduce:transition-none sm:p-8`}
      >
        {children}
      </div>
    </div>
  )
}

function IsiModalAkun({ onClose, onSubmit, editId, form, onChange, saving, error }) {
  const [lihatPassword, setLihatPassword] = useState(false)

  return (
    <Overlay labelId="judul-modal-akun" onClose={onClose} terkunci={saving}>
      <div className="flex items-start justify-between gap-4">
        <h2
          id="judul-modal-akun"
          className="border-l-4 border-orange-500 pl-3 text-xl font-bold text-blue-950"
        >
          {editId ? 'Edit Akun Admin' : 'Tambah Akun Admin'}
        </h2>

        <button
          type="button"
          onClick={onClose}
          disabled={saving}
          aria-label="Tutup"
          className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <CloseOutlinedIcon fontSize="small" />
        </button>
      </div>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="nama-admin" className={labelCls}>
            Nama Lengkap
          </label>
          <input
            id="nama-admin"
            name="nama"
            type="text"
            value={form.nama}
            onChange={onChange}
            placeholder="Masukkan nama lengkap"
            autoComplete="name"
            maxLength={100}
            required
            autoFocus
            className={inputCls}
          />
        </div>

        <div>
          <label htmlFor="email-admin" className={labelCls}>
            Email
          </label>
          <input
            id="email-admin"
            name="email"
            type="email"
            value={form.email}
            onChange={onChange}
            placeholder="Masukkan email"
            autoComplete="off"
            maxLength={100}
            required
            className={inputCls}
          />
        </div>

        <div>
          <label htmlFor="password-admin" className={labelCls}>
            {editId ? 'Password Baru (opsional)' : 'Password'}
          </label>
          <input
            id="password-admin"
            name="password"
            type={lihatPassword ? 'text' : 'password'}
            value={form.password}
            onChange={onChange}
            placeholder={
              editId
                ? 'Kosongkan jika tidak ingin mengubah password'
                : 'Masukkan password'
            }
            autoComplete="new-password"
            required={!editId}
            className={inputCls}
          />

          <label className="mt-2 flex w-fit cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={lihatPassword}
              onChange={(e) => setLihatPassword(e.target.checked)}
              className="size-4 accent-blue-600"
            />
            Lihat password
          </label>

          {editId && (
            <p className="mt-1.5 text-xs text-slate-500">
              Kosongkan jika password tidak ingin diubah.
            </p>
          )}
        </div>

        <div>
          <label htmlFor="status-admin" className={labelCls}>
            Status Akun
          </label>
          <select
            id="status-admin"
            name="status"
            value={form.status}
            onChange={onChange}
            className={`${inputCls} cursor-pointer`}
          >
            <option value="aktif">Aktif</option>
            <option value="nonaktif">Nonaktif</option>
          </select>
        </div>

        {error && (
          <p
            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            role="alert"
          >
            {error}
          </p>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} disabled={saving} className={batalCls}>
            Batal
          </button>

          <button
            type="submit"
            disabled={saving}
            className="cursor-pointer rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:cursor-wait disabled:opacity-70"
          >
            {saving
              ? 'Menyimpan...'
              : editId
                ? 'Simpan Perubahan'
                : 'Simpan Akun'}
          </button>
        </div>
      </form>
    </Overlay>
  )
}

// Popup form tambah/edit akun admin. Props sama seperti versi MUI sebelumnya.
// Isi popup baru dipasang saat open=true, jadi state "Lihat password" ter-reset tiap dibuka.
export default function ModalAkunAdmin({ open, ...props }) {
  if (!open) return null

  return <IsiModalAkun {...props} />
}

// Popup konfirmasi hapus akun admin.
export function KonfirmasiHapusAkun({ open, onClose, onConfirm, nama, deleting }) {
  if (!open) return null

  return (
    <Overlay
      labelId="judul-hapus-akun"
      onClose={onClose}
      terkunci={deleting}
      lebar="max-w-md"
    >
      <div className="flex items-start gap-4">
        <div className="grid size-11 shrink-0 place-items-center rounded-full bg-red-50 text-red-600">
          <IkonPeringatan />
        </div>

        <div className="min-w-0">
          <h2 id="judul-hapus-akun" className="text-xl font-bold text-blue-950">
            Konfirmasi Hapus
          </h2>

          <p className="mt-2 text-sm leading-relaxed break-words">
            Yakin ingin menghapus akun admin{' '}
            {nama ? <strong className="text-slate-800">{nama}</strong> : 'ini'}?
          </p>
        </div>
      </div>

      <div className="mt-6 flex justify-end gap-3">
        <button type="button" onClick={onClose} disabled={deleting} className={batalCls}>
          Batal
        </button>

        <button
          type="button"
          onClick={onConfirm}
          disabled={deleting}
          className="cursor-pointer rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-wait disabled:opacity-70"
        >
          {deleting ? 'Menghapus...' : 'Ya, Hapus'}
        </button>
      </div>
    </Overlay>
  )
}