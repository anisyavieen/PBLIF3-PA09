import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import EditOutlined from '@mui/icons-material/EditOutlined'

import ParameterRow, { GRID_CLS, NUMS_CLS } from '../components/ParameterRow'
import ModalParameter from '../components/ModalParameter'
import ModalGrup from '../components/ModalGrup'
import Notification from '../components/Notification'
import { isAngka, keAngka, KODE_BAWAAN, normalisasiData, siapkanData } from '../components/AturanParameter'

// Route: /dashboard/modul/:id/kelola  (id modul bisa diambil dengan useParams saat sudah tersambung ke API)
const PATH_DAFTAR_MODUL = '/dashboard/modul'

// Ganti sesuai alamat backend (atau pakai env var VITE_API_URL / REACT_APP_API_URL)
const API_URL = 'http://localhost:3000/api/parameter'

/* =====================================================================
   Komunikasi dengan backend (Express + MySQL)
   Backend menyimpan { groups, status } sebagai satu kolom JSON.
   ===================================================================== */
async function muatData() {
  // gagal = true  -> beneran nggak bisa menghubungi server (network error / status bukan 2xx)
  // gagal = false -> server merespons normal, tapi datanya belum ada (pertama kali dipakai)
  try {
    const res = await fetch(API_URL)
    if (!res.ok) return { gagal: true, data: null }
    const d = await res.json()
    if (!d || !Array.isArray(d.groups)) return { gagal: false, data: null }
    const groups = d.groups.map((g) => ({ ...g, params: g.params || [] }))
    return {
      gagal: false,
      data: { groups: siapkanData(groups, newId), status: d.status || 'Aktif' },
    }
  } catch {
    return { gagal: true, data: null }
  }
}

async function simpanData(data) {
  const res = await fetch(API_URL, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) {
    const info = await res.json().catch(() => ({}))
    throw new Error(info.message || 'Gagal menyimpan ke server')
  }
}

/* =====================================================================
   Validasi
   ===================================================================== */
const NAMA_KOLOM = { min: 'Min', def: 'Default', max: 'Maks' }

function validasiBatas({ min, def, max }) {
  const err = {}
  const isi = { min, def, max }
  for (const k of ['min', 'def', 'max']) {
    if (String(isi[k] ?? '').trim() === '') err[k] = `${NAMA_KOLOM[k]} wajib diisi`
    else if (!isAngka(isi[k])) err[k] = `${NAMA_KOLOM[k]} harus berupa angka`
  }
  const okMin = isAngka(min)
  const okMax = isAngka(max)
  const okDef = isAngka(def)
  if (okMin && okMax && keAngka(min) >= keAngka(max)) err.max = 'Maks harus lebih besar dari min'
  if (okDef && okMin && keAngka(def) < keAngka(min)) err.def = 'Default tidak boleh kurang dari min'
  else if (okDef && okMax && keAngka(def) > keAngka(max)) err.def = 'Default tidak boleh lebih dari maks'
  return err
}

function validasiFormParam(form) {
  const e = { ...validasiBatas(form) }
  if (!form.name.trim()) e.name = 'Nama wajib diisi'
  return e
}

function cariError(groups) {
  for (const g of groups) {
    for (const p of g.params) {
      const e = validasiBatas(p)
      const pesan = e.min || e.def || e.max
      if (pesan) return `${p.name}: ${pesan}`
    }
  }
  return ''
}

/* =====================================================================
   Kelas Tailwind (disamakan dengan halaman Hasil Simulasi)
   ===================================================================== */
const filterCls =
  'rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-200'

/* =====================================================================
   Halaman
   ===================================================================== */
let seq = 0
const newId = () => Date.now() * 1000 + (seq++ % 1000)

export default function KelolaParameter() {
  const navigate = useNavigate()

  const [groups, setGroups] = useState([])
  const [status, setStatus] = useState('Aktif')
  const [baseline, setBaseline] = useState('')
  const [loading, setLoading] = useState(true)
  const [gagalMuat, setGagalMuat] = useState(false)

  useEffect(() => {
    (async () => {
      const { gagal, data } = await muatData()
      const dataFinal = data || { groups: siapkanData([], newId), status: 'Aktif' }
      setGagalMuat(gagal) // hanya true kalau beneran gagal konek, bukan saat data masih kosong
      setGroups(dataFinal.groups)
      setStatus(dataFinal.status)
      setBaseline(JSON.stringify({ groups: dataFinal.groups, status: dataFinal.status }))
      setLoading(false)
    })()
  }, [])

  const dirty = JSON.stringify({ groups, status }) !== baseline

  const [notice, setNotice] = useState(null)
  const notify = (message, type = 'success') => setNotice({ type, message })

  // dlg = popup yang terbuka: { kind: 'param' | 'grup', gid?: idGrup, item: objek yang diubah }
  const [dlg, setDlg] = useState(null)
  const tutup = () => setDlg(null)

  /* ---------- Simpan seluruh halaman ---------- */
  const simpanSemua = async () => {
    const { groups: norm } = normalisasiData(groups)
    const pesan = cariError(norm)
    if (pesan) return notify(pesan, 'error')
    const data = { groups: norm, status }
    try {
      await simpanData(data)
      window.dispatchEvent(new Event('vlab-propelan-updated'))
      setGroups(norm)
      setBaseline(JSON.stringify(data))
      notify('Perubahan modul berhasil disimpan.')
    } catch (error) {
      notify(error.message || 'Gagal menyimpan ke server.', 'error')
    }
  }

  /* ---------- Grup (hanya nama & keterangan yang bisa diubah) ---------- */
  const simpanGrup = ({ name, desc }) => {
    const { item } = dlg
    setGroups((gs) => gs.map((g) => (g.id === item.id ? { ...g, name, desc } : g)))
    tutup()
    notify('Grup berhasil diperbarui.')
  }

  /* ---------- Parameter: admin isi langsung Min/Default/Maks di sini ---------- */
  const simpanParam = (form) => {
    const { gid, item } = dlg
    const tetap = KODE_BAWAAN[item.kode]
    const data = tetap ? { ...form, unit: tetap.satuan, dec: tetap.desimal } : form
    setGroups((gs) => gs.map((g) => (g.id !== gid ? g : {
      ...g,
      params: g.params.map((p) => (p.id === item.id ? { ...p, ...data } : p)),
    })))
    tutup()
    notify('Parameter berhasil diperbarui.')
  }

  const ubahNilai = (gid, pid, key, value) => {
    setGroups((gs) => gs.map((g) => (g.id !== gid ? g : {
      ...g,
      params: g.params.map((p) => (p.id === pid ? { ...p, [key]: value } : p)),
    })))
  }

  if (loading) {
    return (
      <main className="mx-auto w-full max-w-5xl text-left text-slate-800">
        <p className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-500 shadow-sm">
          Memuat data parameter...
        </p>
      </main>
    )
  }

  return (
    <>
      <main className="mx-auto w-full max-w-5xl text-left text-slate-800">
        {/* Header */}
        <header className="rounded-2xl border border-blue-400/20 bg-linear-to-r from-[#0a1f47] to-blue-700 p-6 text-white md:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <h1 className="text-2xl font-bold text-white md:text-3xl">Laju Bakar</h1>

              <p className="mt-2 text-blue-50">
                Atur nilai parameter yang dipakai pada rumus r = a·Pⁿ. Koefisien a &amp; n adalah
                nilai tetap hasil kalibrasi pengujian pembakaran, sedangkan P (tekanan) adalah
                satu-satunya parameter yang bisa diatur pengguna lewat slider saat simulasi.
              </p>

              {gagalMuat && (
                <p className="mt-3 border-l-4 border-orange-500 pl-3 text-sm text-orange-200">
                  ⚠ Tidak dapat terhubung ke server, menampilkan nilai sementara. Periksa koneksi backend.
                </p>
              )}
            </div>

            <label className="flex items-center gap-3 text-sm font-semibold text-blue-50">
              Status modul:
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold outline-none focus:ring-2 focus:ring-white/60 ${
                  status === 'Aktif'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                <option value="Aktif">Aktif</option>
                <option value="Nonaktif">Nonaktif</option>
              </select>
            </label>
          </div>
        </header>

        {/* Grup parameter: Parameter Propelan (a, n) & Kondisi Pembakaran (P) */}
        {groups.map((g, gi) => (
          <section
            key={g.id}
            className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <h2 className="border-l-4 border-orange-500 pl-3 text-xl font-bold text-blue-950">
                {g.name}
              </h2>
              <button
                type="button"
                aria-label="Ubah grup"
                onClick={() => setDlg({ kind: 'grup', item: g })}
                className="cursor-pointer rounded-lg border border-slate-300 bg-white p-1.5 text-slate-600 transition hover:border-blue-600 hover:bg-blue-50 hover:text-blue-700"
              >
                <EditOutlined fontSize="small" />
              </button>
            </div>

            {g.desc && <p className="mt-2 text-sm text-slate-600">{g.desc}</p>}

            {gi === 0 && (
              <p className="mt-2 text-sm text-slate-500">
                Isi kolom Default dengan nilai hasil kalibrasi pengujian pembakaran.
              </p>
            )}
            {gi === 1 && (
              <p className="mt-2 text-sm text-slate-500">
                Satu-satunya variabel yang memengaruhi hasil simulasi. Rentang ini jadi batas slider
                yang bisa diatur pengguna di halaman Uji Coba.
              </p>
            )}

            <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
              {/* Header kolom */}
              <div className={`${GRID_CLS} hidden bg-blue-950 px-4 py-3 text-sm font-semibold text-white md:grid`}>
                <span>Parameter</span>
                <div className={`${NUMS_CLS} text-center`}>
                  <span>Min</span>
                  <span>Default</span>
                  <span>Maks</span>
                </div>
                <div />
              </div>

              {g.params.map((p) => (
                <ParameterRow
                  key={p.id}
                  param={p}
                  errors={validasiBatas(p)}
                  onChange={(key, value) => ubahNilai(g.id, p.id, key, value)}
                  onEdit={() => setDlg({ kind: 'param', gid: g.id, item: p })}
                />
              ))}
            </div>
          </section>
        ))}

        {/* Footer */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate(PATH_DAFTAR_MODUL)}
            className="cursor-pointer rounded-lg bg-blue-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-900"
          >
            Kembali ke daftar modul
          </button>

          <div className="flex flex-wrap items-center gap-3">
            {dirty && (
              <span className="rounded-md bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-700">
                Ada perubahan yang belum disimpan
              </span>
            )}
            <button
              type="button"
              onClick={() => navigate(PATH_DAFTAR_MODUL)}
              className="cursor-pointer rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={simpanSemua}
              className="cursor-pointer rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600 focus:ring-2 focus:ring-orange-200 focus:outline-none"
            >
              Simpan perubahan
            </button>
          </div>
        </div>
      </main>

      <ModalParameter
        open={dlg?.kind === 'param'}
        initial={dlg?.kind === 'param' ? dlg.item : null}
        validasi={validasiFormParam}
        onClose={tutup}
        onSave={simpanParam}
      />
      <ModalGrup
        open={dlg?.kind === 'grup'}
        initial={dlg?.kind === 'grup' ? dlg.item : null}
        onClose={tutup}
        onSave={simpanGrup}
      />

      <Notification
        open={Boolean(notice)}
        message={notice?.message || ''}
        severity={notice?.type || 'success'}
        onClose={() => setNotice(null)}
      />
    </>
  )
}