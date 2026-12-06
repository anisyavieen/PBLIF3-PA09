import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import AddOutlinedIcon from '@mui/icons-material/AddOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined'

import ModalAkunAdmin, { KonfirmasiHapusAkun } from '../components/ModalAkunAdmin'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'
const ADMIN_ENDPOINT = `${API_URL}/api/admins`

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('user')) || {}
  } catch {
    return {}
  }
}

function normalizeAdmin(item) {
  const rawStatus = item.status

  const isActive =
    rawStatus === true ||
    rawStatus === 1 ||
    ['aktif', 'active'].includes(String(rawStatus).toLowerCase())

  return {
    id: item.id ?? item._id,
    email: item.email ?? '',
    nama: item.nama ?? item.name ?? '',
    status: isActive ? 'aktif' : 'nonaktif',
  }
}

const sel = 'px-4 py-3.5'
const selState = 'px-4 py-8 text-center text-slate-500'

// Ikon centang (berhasil) / tanda seru (gagal), SVG langsung supaya tidak bergantung nama ikon MUI.
function IkonStatus({ error }) {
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
      className={`shrink-0 ${error ? 'text-red-600' : 'text-emerald-600'}`}
    >
      <circle cx="12" cy="12" r="9" />
      {error ? (
        <>
          <path d="M12 8v5" />
          <path d="M12 16.5h.01" />
        </>
      ) : (
        <path d="M8 12.5l3 3 5-6" />
      )}
    </svg>
  )
}

// Notifikasi CRUD: muncul di atas (kanan atas di desktop, tengah atas di HP).
function Toast({ open, message, severity, onClose }) {
  // Simpan isi terakhir supaya teks tidak hilang lebih dulu saat animasi menutup.
  const [terakhir, setTerakhir] = useState({ message, severity })

  if (open && (terakhir.message !== message || terakhir.severity !== severity)) {
    setTerakhir({ message, severity })
  }

  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  })

  useEffect(() => {
    if (!open) return

    const timer = setTimeout(() => onCloseRef.current?.(), 4000)

    return () => clearTimeout(timer)
  }, [open, message])

  const isError = terakhir.severity === 'error'

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-4 z-100 flex justify-center px-4 md:top-6 md:justify-end md:px-8"
      aria-live="polite"
    >
      <div
        role={isError ? 'alert' : 'status'}
        aria-hidden={!open}
        className={`flex w-full max-w-sm items-start gap-3 rounded-xl border-l-4 bg-white p-4 shadow-xl ring-1 ring-slate-200 transition duration-300 motion-reduce:transition-none ${
          isError ? 'border-red-500' : 'border-emerald-500'
        } ${
          open
            ? 'pointer-events-auto translate-y-0 opacity-100'
            : '-translate-y-4 opacity-0'
        }`}
      >
        <IkonStatus error={isError} />

        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-slate-800">
            {isError ? 'Gagal' : 'Berhasil'}
          </p>
          <p className="mt-0.5 text-sm leading-snug break-words text-slate-600">
            {terakhir.message}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onClose?.()}
          tabIndex={open ? 0 : -1}
          aria-label="Tutup notifikasi"
          className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
        >
          <CloseOutlinedIcon fontSize="small" />
        </button>
      </div>
    </div>
  )
}

function KontrolAkunAdmin() {
  const navigate = useNavigate()
  const user = getStoredUser()

  const [admins, setAdmins] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({
    nama: '',
    email: '',
    password: '',
    status: 'aktif',
  })
  const [saving, setSaving] = useState(false)
  const [modalError, setModalError] = useState('')

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const [notice, setNotice] = useState(null)

  const authFetch = useCallback(
    async (url, options = {}) => {
      const token = localStorage.getItem('token')

      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...options.headers,
        },
      })

      if (response.status === 401) {
        localStorage.removeItem('token')
        navigate('/login', { replace: true })
        throw new Error('Sesi berakhir. Silakan login kembali.')
      }

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Terjadi kesalahan.')
      }

      return data
    },
    [navigate]
  )

  const loadAdmins = useCallback(async () => {
    try {
      setLoading(true)
      setLoadError('')

      const data = await authFetch(ADMIN_ENDPOINT)
      const list = Array.isArray(data)
        ? data
        : data.admins ?? data.data ?? []

      setAdmins(list.map(normalizeAdmin))
    } catch (error) {
      setLoadError(error.message || 'Gagal memuat data admin.')
    } finally {
      setLoading(false)
    }
  }, [authFetch])

  useEffect(() => {
    loadAdmins()
  }, [loadAdmins])

  const closeNotice = useCallback(() => {
    setNotice(null)
  }, [])

  const openAdd = () => {
    setForm({
      nama: '',
      email: '',
      password: '',
      status: 'aktif',
    })
    setModalError('')
    setModal({ mode: 'add', akun: null })
  }

  const openEdit = (akun) => {
    setForm({
      nama: akun.nama,
      email: akun.email,
      password: '',
      status: akun.status,
    })
    setModalError('')
    setModal({ mode: 'edit', akun })
  }

  const closeModal = () => {
    if (saving) return
    setModal(null)
    setModalError('')
  }

  const handleFormChange = (event) => {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleSave = async (event) => {
    event.preventDefault()

    if (!modal) return

    const isEdit = modal.mode === 'edit'
    const payload = {
      nama: form.nama,
      email: form.email,
      status: form.status,
    }

    if (form.password) {
      payload.password = form.password
    }

    try {
      setSaving(true)
      setModalError('')

      await authFetch(
        isEdit
          ? `${ADMIN_ENDPOINT}/${modal.akun.id}`
          : ADMIN_ENDPOINT,
        {
          method: isEdit ? 'PUT' : 'POST',
          body: JSON.stringify(payload),
        }
      )

      setModal(null)

      await loadAdmins()

      setNotice({
        type: 'success',
        message: isEdit
          ? 'Akun admin berhasil diperbarui.'
          : 'Akun admin berhasil ditambahkan.',
      })
    } catch (error) {
      setModalError(error.message || 'Gagal menyimpan akun.')
    } finally {
      setSaving(false)
    }
  }

  const openDelete = (akun) => {
    setDeleteTarget(akun)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return

    try {
      setDeleting(true)

      await authFetch(`${ADMIN_ENDPOINT}/${deleteTarget.id}`, {
        method: 'DELETE',
      })

      setDeleteTarget(null)

      await loadAdmins()

      setNotice({
        type: 'success',
        message: 'Akun admin berhasil dihapus.',
      })
    } catch (error) {
      setNotice({
        type: 'error',
        message: error.message || 'Gagal menghapus akun.',
      })
    } finally {
      setDeleting(false)
    }
  }

  const renderBody = () => {
    if (loading) {
      return (
        <tr>
          <td colSpan="5" className={selState}>
            Memuat data admin...
          </td>
        </tr>
      )
    }

    if (loadError) {
      return (
        <tr>
          <td colSpan="5" className={`${selState} text-red-700`}>
            <p>{loadError}</p>
            <button
              type="button"
              onClick={loadAdmins}
              className="mt-3 cursor-pointer rounded-lg border border-blue-600 bg-white px-4 py-1.5 text-sm font-semibold text-blue-700 hover:bg-blue-50"
            >
              Coba Lagi
            </button>
          </td>
        </tr>
      )
    }

    if (admins.length === 0) {
      return (
        <tr>
          <td colSpan="5" className={selState}>
            Belum ada data akun admin.
          </td>
        </tr>
      )
    }

    return admins.map((akun, index) => (
      <tr
        key={akun.id}
        className="border-t border-slate-200 transition hover:bg-slate-50"
      >
        <td className={`${sel} text-center`}>{index + 1}</td>
        <td className={`${sel} break-all`}>{akun.email}</td>
        <td className={sel}>{akun.nama}</td>
        <td className={`${sel} text-center`}>
          <span
            className={`inline-flex rounded-md px-2.5 py-1 text-xs font-semibold ${
              akun.status === 'aktif'
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            {akun.status === 'aktif' ? 'Aktif' : 'Nonaktif'}
          </span>
        </td>
        <td className={sel}>
          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => openEdit(akun)}
              aria-label={`Edit akun ${akun.nama}`}
              title="Edit"
              className="grid size-9 cursor-pointer place-items-center rounded-lg border border-orange-200 bg-orange-50 text-orange-700 transition hover:border-orange-400 hover:bg-orange-100"
            >
              <EditOutlinedIcon fontSize="small" />
            </button>

            <button
              type="button"
              onClick={() => openDelete(akun)}
              aria-label={`Hapus akun ${akun.nama}`}
              title="Hapus"
              className="grid size-9 cursor-pointer place-items-center rounded-lg border border-red-200 bg-red-50 text-red-700 transition hover:border-red-400 hover:bg-red-100"
            >
              <DeleteOutlineOutlinedIcon fontSize="small" />
            </button>
          </div>
        </td>
      </tr>
    ))
  }

  return (
    <main className="mx-auto w-full max-w-5xl text-left text-slate-800">
      <header className="rounded-2xl border border-blue-400/20 bg-linear-to-r from-[#0a1f47] to-blue-700 p-6 text-white md:p-8">
        <h1 className="text-2xl font-bold text-white md:text-3xl">
          Dashboard Kontrol Akun Admin
        </h1>

        <p className="mt-2 text-blue-50">
          Selamat datang, {user.nama || user.name || 'Super Admin'}. Kelola
          akun admin V-LabVerse: tambah, ubah, atau hapus akun.
        </p>

        <p className="mt-3 border-l-4 border-orange-500 pl-3 text-sm text-blue-100">
          Perubahan akun langsung tersimpan ke database.
        </p>
      </header>

      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="border-l-4 border-orange-500 pl-3 text-xl font-bold text-blue-950">
            Daftar Akun Admin
          </h2>

          <button
            type="button"
            onClick={openAdd}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600"
          >
            <AddOutlinedIcon fontSize="small" />
            <span>Tambah Akun Admin</span>
          </button>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-160 text-sm text-slate-700">
            <thead className="bg-blue-950 text-white">
              <tr>
                <th className="w-16 px-4 py-3 text-center font-semibold">No</th>
                <th className="px-4 py-3 text-left font-semibold">Email</th>
                <th className="px-4 py-3 text-left font-semibold">Nama</th>
                <th className="px-4 py-3 text-center font-semibold">Status</th>
                <th className="px-4 py-3 text-center font-semibold">Aksi</th>
              </tr>
            </thead>

            <tbody>{renderBody()}</tbody>
          </table>
        </div>
      </section>

      <ModalAkunAdmin
        open={Boolean(modal)}
        onClose={closeModal}
        onSubmit={handleSave}
        editId={modal?.mode === 'edit' ? modal.akun.id : null}
        form={form}
        onChange={handleFormChange}
        saving={saving}
        error={modalError}
      />

      <KonfirmasiHapusAkun
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        nama={deleteTarget?.nama || ''}
        deleting={deleting}
      />

      <Toast
        open={Boolean(notice)}
        message={notice?.message || ''}
        severity={notice?.type || 'success'}
        onClose={closeNotice}
      />
    </main>
  )
}

export default KontrolAkunAdmin