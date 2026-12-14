// Aturan angka & parameter bawaan untuk fitur Kelola Parameter.
// Rumus yang dipakai: r = a * P^n  (r = laju bakar, P = tekanan ruang bakar, satuan Bar)
// Hanya 3 parameter yang wajib secara rumus: a, n, P.
// Tidak ada konsep "jenis propelan" lagi — nilainya langsung diisi di kolom Default
// masing-masing parameter lewat ModalParameter (tombol ✎ di tiap baris).
//
// Dipakai bersama oleh KelolaParameter, ModalParameter, dan ParameterRow.

/* =====================================================================
   Bagian 1 — Helper angka (tidak berubah)
   ===================================================================== */
export const isAngka = (s) => /^-?\d+([.,]\d+)?$/.test(String(s ?? '').trim())
export const keAngka = (s) => parseFloat(String(s ?? '').trim().replace(',', '.'))

export function desimalDari(dec) {
  const d = parseInt(String(dec ?? '').trim(), 10)
  return Number.isInteger(d) && d >= 0 ? d : 2
}

export function batasiDesimal(value, dec) {
  const d = desimalDari(dec)
  let s = String(value ?? '').replace(/[^\d.,-]/g, '')
  const minus = s.startsWith('-') ? '-' : ''
  s = s.replace(/-/g, '')
  const i = s.search(/[.,]/)
  if (i === -1) return minus + s
  const bulat = s.slice(0, i)
  if (d === 0) return minus + bulat
  const pecahan = s.slice(i + 1).replace(/[.,]/g, '').slice(0, d)
  return `${minus}${bulat}${s[i]}${pecahan}`
}

export function rapikan(value, dec) {
  if (!isAngka(value)) return value
  const hasil = keAngka(value).toFixed(desimalDari(dec)).replace('.', ',')
  return hasil.replace(/^-(0(,0+)?)$/, '$1')
}

/* =====================================================================
   Bagian 2 — Parameter bawaan (flat, tanpa jenis propelan)
   Kode internal tekanan tetap "pc", label yang ditampilkan "P", sesuai rumus r = a·Pⁿ.
   ===================================================================== */
export const KODE_BAWAAN = {
  a: { satuan: '', desimal: '2' },
  n: { satuan: '', desimal: '3' },
  pc: { satuan: 'Bar', desimal: '1' },
}

const NAMA_GRUP = ['Parameter Propelan', 'Kondisi Pembakaran']
const PARAM_BAWAAN = {
  a: {
    grup: 0,
    name: 'Koefisien laju bakar (a)',
    desc: 'Nilai tetap hasil kalibrasi pengujian pembakaran. Makin besar, propelan terbakar makin cepat.',
    min: '0,1', def: '0,306', max: '5',
  },
  n: {
    grup: 0,
    name: 'Eksponen tekanan (n)',
    desc: 'Nilai tetap hasil kalibrasi. Makin besar, laju bakar makin sensitif terhadap perubahan tekanan.',
    min: '0', def: '0,5', max: '1',
  },
  pc: {
    grup: 1,
    name: 'Tekanan (P)',
    desc: 'Satu-satunya variabel yang memengaruhi laju bakar dalam rumus r = a·Pⁿ. Rentang ini jadi batas slider yang bisa diatur pengguna saat simulasi.',
    min: '10', def: '69', max: '200',
  },
}

// Dikenali dari nama kalau data lama belum punya `kode`.
const KODE_DARI_SIMBOL = { a: 'a', n: 'n', p: 'pc', pc: 'pc' }
const KATA_KUNCI = [
  ['a', 'koefisien'], ['n', 'eksponen'], ['pc', 'tekanan'],
]

const dariSimbol = (nama) => {
  const m = nama.match(/\(\s*([^()\s]+)\s*\)\s*$/)
  return m ? KODE_DARI_SIMBOL[m[1].toLowerCase()] : undefined
}
const dariKataKunci = (nama) => {
  const kecil = nama.toLowerCase()
  const hit = KATA_KUNCI.find(([, kata]) => kecil.includes(kata))
  return hit ? hit[0] : undefined
}

export function tandaiKode(groups) {
  const terpakai = new Set()
  groups.forEach((g) => (g.params || []).forEach((p) => p.kode && terpakai.add(p.kode)))
  const tahap = (cari) => (gs) => gs.map((g) => ({
    ...g,
    params: (g.params || []).map((p) => {
      if (p.kode) return p
      const kode = cari(String(p.name ?? ''))
      if (!kode || terpakai.has(kode)) return p
      terpakai.add(kode)
      return { ...p, kode }
    }),
  }))
  return tahap(dariKataKunci)(tahap(dariSimbol)(groups))
}

export function lengkapiParam(p) {
  const tetap = p.kode ? KODE_BAWAAN[p.kode] : null
  const unit = tetap ? tetap.satuan : p.unit ?? ''
  const dec = tetap ? tetap.desimal : String(p.dec ?? '2')
  return { ...p, unit, dec, min: rapikan(p.min, dec), def: rapikan(p.def, dec), max: rapikan(p.max, dec) }
}

export function normalisasiData(groups) {
  const g2 = groups.map((g) => ({ ...g, params: (g.params || []).map(lengkapiParam) }))
  return { groups: g2 }
}

// buatId = fungsi pembuat id baru. Panggil siapkanData([], buatId) untuk data awal.
export function siapkanData(groups, buatId) {
  let g = tandaiKode(groups)
    .map((gr) => ({ ...gr, params: (gr.params || []).filter((p) => p.kode && KODE_BAWAAN[p.kode]) }))
    .filter((gr) => gr.params.length > 0)

  const ada = new Set(g.flatMap((gr) => gr.params.map((p) => p.kode)))
  for (const kode of Object.keys(PARAM_BAWAAN)) {
    if (ada.has(kode)) continue
    const { grup, ...isi } = PARAM_BAWAAN[kode]
    while (g.length <= grup) {
      g = [...g, { id: buatId(), name: NAMA_GRUP[g.length] ?? 'Grup Parameter', desc: '', params: [] }]
    }
    const baru = { id: buatId(), kode, ...isi }
    g = g.map((gr, i) => (i === grup ? { ...gr, params: [...gr.params, baru] } : gr))
  }
  return normalisasiData(g).groups
}

// Untuk halaman UjiCoba.jsx: ambil parameter lewat kode.
//   const p = ambilByKode(groups)
//   const r = p.a.def * Math.pow(nilaiPpilihanUser, p.n.def)
export function ambilByKode(groups) {
  const hasil = {}
  groups.forEach((g) => (g.params || []).forEach((p) => { if (p.kode) hasil[p.kode] = p }))
  return hasil
}