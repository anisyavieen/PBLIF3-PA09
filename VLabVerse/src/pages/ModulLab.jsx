import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ModalModul from '../components/ModalModul';

import AddIcon from '@mui/icons-material/Add'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlineOutlined";
import RocketLaunchOutlinedIcon from '@mui/icons-material/RocketLaunchOutlined'
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined'
import ShowChartOutlinedIcon from '@mui/icons-material/ShowChartOutlined'
import BubbleChartOutlinedIcon from '@mui/icons-material/BubbleChartOutlined'
import ScienceOutlinedIcon from '@mui/icons-material/ScienceOutlined'

import ConfirmDelete from '../components/ConfirmDelete'

const API_URL = "http://localhost:3000/api/modul";

async function requestModul(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
    },
    ...options,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Gagal memproses modul.");
  }

  return data;
}

async function getModul() {
  return requestModul(API_URL);
}

async function createModul(payload) {
  return requestModul(API_URL, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

async function updateModul(id, payload) {
  return requestModul(`${API_URL}/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

async function deleteModul(id) {
  return requestModul(`${API_URL}/${id}`, {
    method: "DELETE",
  });
}


const ICON_BY_NAME = {
  'laju bakar': <RocketLaunchOutlinedIcon />,
  ftir: <ShowChartOutlinedIcon />,
  'sem-eds': <BubbleChartOutlinedIcon />,
}

function normalizeModul(item) {
  const rawStatus = item.status

  const isActive =
    rawStatus === true ||
    rawStatus === 1 ||
    ['aktif', 'active'].includes(String(rawStatus).toLowerCase())

  const nama = item.nama ?? item.name ?? ''

  return {
    id: item.id ?? item._id,
    nama,
    deskripsi: item.deskripsi ?? item.description ?? '',
    aktif: isActive,
    // sesuaikan nama field ini dengan respons backend nanti
    parameter: Number(item.jumlah_parameter ?? item.parameter ?? 0),
    grup: Number(item.jumlah_grup ?? item.grup ?? 0),
    icon: ICON_BY_NAME[nama.toLowerCase()] ?? <ScienceOutlinedIcon />,
  }
}

/* ---------- Kelas Tailwind (disamakan dengan halaman Kontrol Akun Admin) ---------- */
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

// Notifikasi: muncul di atas (kanan atas di desktop, tengah atas di HP).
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

/* ---------- Halaman Daftar Modul ---------- */
function DaftarModul() {
  const navigate = useNavigate()
  const [modules, setModules] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({ nama: '', deskripsi: '', status: 'aktif' })
  const [saving, setSaving] = useState(false)
  const [modalError, setModalError] = useState('')

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const [notice, setNotice] = useState(null)

  const loadModules = useCallback(async () => {
    try {
      setLoading(true)
      setLoadError('')

      const list = await getModul()

      setModules(list.map(normalizeModul))
    } catch (error) {
      setLoadError(error.message || 'Gagal memuat data modul.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadModules()
  }, [loadModules])

  const closeNotice = useCallback(() => {
    setNotice(null)
  }, [])

  const openAdd = () => {
    setForm({ nama: '', deskripsi: '', status: 'aktif' })
    setModalError('')
    setModal({ mode: 'add', modul: null })
  }

  const openEdit = (modul) => {
    setForm({
      nama: modul.nama,
      deskripsi: modul.deskripsi,
      status: modul.aktif ? 'aktif' : 'nonaktif',
    })
    setModalError('')
    setModal({ mode: 'edit', modul })
  }

  const closeModal = () => {
    if (saving) return
    setModal(null)
    setModalError('')
  }

  const handleFormChange = (event) => {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  const handleSave = async (event) => {
    event.preventDefault()

    if (!modal) return

    const isEdit = modal.mode === 'edit'

    try {
      setSaving(true)
      setModalError('')

      if (isEdit) {
        await updateModul(modal.modul.id, form)
      } else {
        await createModul(form)
      }

      setModal(null)
      await loadModules()

      setNotice({
        type: 'success',
        message: isEdit
          ? 'Modul berhasil diperbarui.'
          : 'Modul berhasil ditambahkan.',
      })
    } catch (error) {
      setModalError(error.message || 'Gagal menyimpan modul.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return

    try {
      setDeleting(true)

      await deleteModul(deleteTarget.id)

      setDeleteTarget(null)
      await loadModules()

      setNotice({ type: 'success', message: 'Modul berhasil dihapus.' })
    } catch (error) {
      setNotice({
        type: 'error',
        message: error.message || 'Gagal menghapus modul.',
      })
    } finally {
      setDeleting(false)
    }
  }

  const handleKelola = (modul) => {
    if (modul.nama.toLowerCase() === 'laju bakar') {
      navigate(`/dashboard/modul/${modul.id}/kelola`)
    } else {
      navigate(`/dashboard/modul/${modul.id}/kelola-baru`, {
        state: { nama: modul.nama },
      })
    }
  }

  const renderBody = () => {
    if (loading) {
      return (
        <tr>
          <td colSpan="6" className={selState}>
            Memuat data modul...
          </td>
        </tr>
      )
    }

    if (loadError) {
      return (
        <tr>
          <td colSpan="6" className={`${selState} text-red-700`}>
            <p>{loadError}</p>
            <button
              type="button"
              onClick={loadModules}
              className="mt-3 cursor-pointer rounded-lg border border-blue-600 bg-white px-4 py-1.5 text-sm font-semibold text-blue-700 hover:bg-blue-50"
            >
              Coba Lagi
            </button>
          </td>
        </tr>
      )
    }

    if (modules.length === 0) {
      return (
        <tr>
          <td colSpan="6" className={selState}>
            Belum ada modul. Klik "Tambah Modul Baru" untuk membuat modul pertama.
          </td>
        </tr>
      )
    }

    return modules.map((modul, index) => {
      const { nama, deskripsi, icon, aktif, parameter, grup } = modul

      const info =
        parameter > 0 ? `${parameter} Parameter • ${grup} Grup` : 'Belum ada parameter'

      return (
        <tr
          key={modul.id}
          className="border-t border-slate-200 transition hover:bg-slate-50"
        >
          <td className={`${sel} text-center`}>{index + 1}</td>
          <td className={sel}>
            <span className="inline-flex items-center gap-2 font-semibold text-blue-950">
              <span className="text-blue-700 [&_svg]:size-5">{icon}</span>
              <span>{nama}</span>
            </span>
          </td>
          <td className={`${sel} text-slate-600`}>{deskripsi || '-'}</td>
          <td className={`${sel} text-center`}>
            <span
              className={`inline-flex rounded-md px-2.5 py-1 text-xs font-semibold ${
                aktif
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {aktif ? 'Aktif' : 'Nonaktif'}
            </span>
          </td>
          <td className={`${sel} text-center whitespace-nowrap text-slate-500`}>
            {info}
          </td>
          <td className={sel}>
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => handleKelola(modul)}
                className="h-9 cursor-pointer rounded-lg bg-blue-950 px-4 text-sm font-semibold text-white transition hover:bg-blue-900"
              >
                Kelola
              </button>

              <button
                type="button"
                onClick={() => openEdit(modul)}
                aria-label={`Edit modul ${nama}`}
                title="Edit"
                className="grid size-9 cursor-pointer place-items-center rounded-lg border border-orange-200 bg-orange-50 text-orange-700 transition hover:border-orange-400 hover:bg-orange-100"
              >
                <EditOutlinedIcon fontSize="small" />
              </button>

              <button
                type="button"
                onClick={() => setDeleteTarget(modul)}
                aria-label={`Hapus modul ${nama}`}
                title="Hapus"
                className="grid size-9 cursor-pointer place-items-center rounded-lg border border-red-200 bg-red-50 text-red-700 transition hover:border-red-400 hover:bg-red-100"
              >
                <DeleteOutlineIcon fontSize="small" />
              </button>
            </div>
          </td>
        </tr>
      )
    })
  }

  return (
    <main className="mx-auto w-full max-w-5xl text-left text-slate-800">
      <header className="rounded-2xl border border-blue-400/20 bg-linear-to-r from-[#0a1f47] to-blue-700 p-6 text-white md:p-8">
        <h1 className="text-2xl font-bold text-white md:text-3xl">Daftar Modul</h1>

        <p className="mt-2 text-blue-50">
          Modul laboratorium yang tersedia di simulator. Setiap modul punya parameter
          dan model tersendiri. Pilih "Kelola" untuk mengaturnya.
        </p>
      </header>

      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="border-l-4 border-orange-500 pl-3 text-xl font-bold text-blue-950">
            Daftar Modul Laboratorium
          </h2>

          <button
            type="button"
            onClick={openAdd}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600"
          >
            <AddIcon fontSize="small" />
            <span>Tambah Modul Baru</span>
          </button>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-200 text-sm text-slate-700">
            <thead className="bg-blue-950 text-white">
              <tr>
                <th className="w-16 px-4 py-3 text-center font-semibold">No</th>
                <th className="px-4 py-3 text-left font-semibold">Modul</th>
                <th className="px-4 py-3 text-left font-semibold">Deskripsi</th>
                <th className="px-4 py-3 text-center font-semibold">Status</th>
                <th className="px-4 py-3 text-center font-semibold">Parameter</th>
                <th className="px-4 py-3 text-center font-semibold">Aksi</th>
              </tr>
            </thead>

            <tbody>{renderBody()}</tbody>
          </table>
        </div>
      </section>

      <ModalModul
        open={Boolean(modal)}
        onClose={closeModal}
        onSubmit={handleSave}
        editId={modal?.mode === 'edit' ? modal.modul.id : null}
        form={form}
        onChange={handleFormChange}
        saving={saving}
        error={modalError}
      />

      <ConfirmDelete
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
export default DaftarModul