import { useEffect, useState } from 'react'

const API_URL = 'http://localhost:3000/api/landing-page'

const defaultData = {
  hero: {
    judul: '',
    deskripsi: '',
    gambar: '',
  },
  fitur: [
    { judul: '', keterangan: '' },
    { judul: '', keterangan: '' },
    { judul: '', keterangan: '' },
    { judul: '', keterangan: '' },
  ],
  langkah: [
    { judul: '', keterangan: '' },
    { judul: '', keterangan: '' },
    { judul: '', keterangan: '' },
    { judul: '', keterangan: '' },
  ],
  kontak: {
    judul: 'Jelajahi Sains Melalui Simulasi',
    deskripsi:
      'Laboratorium virtual untuk simulasi laju bakar propelan. Pelajari parameter pengujian, jalankan simulasi, dan pahami hasilnya dengan lebih mudah melalui V-LabVerse.',
    email: '',
    whatsapp: '',
    instagram: '',
    youtube: '',
    facebook: '',
    alamat: '',
  },
}

async function requestAPI(url, options = {}) {
  const token = localStorage.getItem('token')

  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Permintaan gagal.')
  }

  return data
}

function parseContact(description) {
  try {
    return JSON.parse(description || '{}')
  } catch {
    return {}
  }
}

function mapRowsToForm(rows) {
  const hero = rows.find((row) => row.section_key === 'hero')
  const kontak = rows.find((row) => row.section_key === 'kontak')

  const fitur = [1, 2, 3, 4].map((number) => {
    const row = rows.find(
      (item) => item.section_key === `fitur_${number}`
    )

    return {
      judul: row?.title || '',
      judul_en: row?.title_en || '',
      keterangan_en: row?.description_en || '',
      keterangan: row?.description || '',
    }
  })

  const langkah = [1, 2, 3, 4].map((number) => {
    const row = rows.find(
      (item) => item.section_key === `langkah_${number}`
    )

    return {
      judul: row?.title || '',
      judul_en: row?.title_en || '',
      keterangan_en: row?.description_en || '',
      keterangan: row?.description || '',
    }
  })

  return {
    hero: {
      judul: hero?.title || '',
      judul_en: hero?.title_en || '',
      deskripsi_en: hero?.description_en || '',
      deskripsi: hero?.description || '',
      gambar: hero?.image_url || '',
    },
    fitur,
    langkah,
    kontak: {
      ...defaultData.kontak,
      ...parseContact(kontak?.description),
    },
  }
}

function IsianInggris({ label, value, onChange, rows }) {
  const Kotak = rows ? 'textarea' : 'input'

  return (
    <label className="mb-4 flex flex-col gap-1.5 text-sm font-semibold text-slate-700">
      {label} (English, opsional)
      <Kotak
        className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-normal text-slate-800 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-400/20"
        rows={rows}
        maxLength={rows ? undefined : 255}
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  )
}

export default function LandingPageAdmin() {
  const [form, setForm] = useState(defaultData)
  const [pesan, setPesan] = useState('')
  const [dataDatabase, setDataDatabase] = useState([])
  const [memuat, setMemuat] = useState(true)
  const [menyimpan, setMenyimpan] = useState(false)

  useEffect(() => {
    async function loadData() {
      try {
        const rows = await requestAPI(API_URL)

        setDataDatabase(rows)
        setForm(mapRowsToForm(rows))
      } catch (error) {
        setPesan(`Gagal mengambil data: ${error.message}`)
      } finally {
        setMemuat(false)
      }
    }

    loadData()
  }, [])

  useEffect(() => {
    if (!pesan) return

    const timer = setTimeout(() => setPesan(''), 5000)

    return () => clearTimeout(timer)
  }, [pesan])

  const handleHeroChange = (field, value) => {
    setForm((prev) => ({
      ...prev,
      hero: {
        ...prev.hero,
        [field]: value,
      },
    }))
  }

  const handleHeroImageUpload = async (file) => {
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setPesan('File harus berupa gambar.')
      return
    }

    const formData = new FormData()
    formData.append('gambar', file)

    try {
      setPesan('Mengunggah foto...')

      const token = localStorage.getItem('token')

      const response = await fetch(`${API_URL}/upload`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Gagal mengunggah foto.')
      }

      handleHeroChange('gambar', data.image_url)
      setPesan('Foto berhasil diunggah.')
    } catch (error) {
      setPesan(`Gagal mengunggah foto: ${error.message}`)
    }
  }

  const handleCardChange = (section, index, field, value) => {
    setForm((prev) => ({
      ...prev,
      [section]: prev[section].map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }))
  }

  const handleContactChange = (field, value) => {
    setForm((prev) => ({
      ...prev,
      kontak: {
        ...prev.kontak,
        [field]: value,
      },
    }))
  }

  const handleSave = async (event) => {
    event.preventDefault()

    if (menyimpan || memuat) return

    if (!form.hero.judul.trim()) {
      setPesan('Judul Hero wajib diisi.')
      return
    }

    if (form.hero.gambar && form.hero.gambar.length > 255) {
      setPesan('Path gambar maksimal 255 karakter.')
      return
    }

    setMenyimpan(true)
    setPesan('')

    try {
      const konten = [
        {
          section_key: 'hero',
          title: form.hero.judul.trim(),
          title_en: form.hero.judul_en?.trim() || '',
          description_en: form.hero.deskripsi_en || '',
          description: form.hero.deskripsi,
          image_url: form.hero.gambar || null,
        },
        ...form.fitur.map((item, index) => ({
          section_key: `fitur_${index + 1}`,
          title: item.judul.trim(),
          title_en: item.judul_en?.trim() || '',
          description_en: item.keterangan_en || '',
          description: item.keterangan,
        })),
        ...form.langkah.map((item, index) => ({
          section_key: `langkah_${index + 1}`,
          title: item.judul.trim(),
          title_en: item.judul_en?.trim() || '',
          description_en: item.keterangan_en || '',
          description: item.keterangan,
        })),
        {
          section_key: 'kontak',
          title: 'Kontak',
          description: JSON.stringify(form.kontak),
        },
      ]

      for (const item of konten) {
        const lama = dataDatabase.find(
          (row) => row.section_key === item.section_key
        )

        const payload = {
          section_key: item.section_key,
          title: item.title,
          description: item.description || null,
          title_en: item.title_en,
          description_en: item.description_en,
          image_url:
            item.image_url !== undefined
              ? item.image_url
              : lama?.image_url || null,
          button_text: lama?.button_text || null,
          button_link: lama?.button_link || null,
        }

        if (lama) {
          await requestAPI(`${API_URL}/${lama.id}`, {
            method: 'PUT',
            body: JSON.stringify(payload),
          })
        } else {
          await requestAPI(API_URL, {
            method: 'POST',
            body: JSON.stringify(payload),
          })
        }
      }

      const rowsTerbaru = await requestAPI(API_URL)

      setDataDatabase(rowsTerbaru)
      setForm(mapRowsToForm(rowsTerbaru))
      setPesan('Data berhasil diubah!')
    } catch (error) {
      setPesan(`Gagal menyimpan: ${error.message}`)
    } finally {
      setMenyimpan(false)
    }
  }

  const handleCancel = () => {
    setForm(mapRowsToForm(dataDatabase))
    setPesan('')
  }

  return (
    <main className="mx-auto w-full max-w-5xl text-left text-slate-800">
      <header className="rounded-2xl border border-blue-400/20 bg-linear-to-r from-[#0a1f47] to-blue-700 p-6 text-white md:p-8">
        <h1 className="text-2xl font-bold text-white md:text-3xl">
          Kelola Konten Halaman Utama
        </h1>

        <p className="mt-2 text-blue-50">
          Edit konten utama, fitur, langkah penggunaan, dan informasi
          kontak halaman utama V-LabVerse.
        </p>

        <p className="mt-3 border-l-4 border-orange-500 pl-3 text-sm text-blue-100">
          Perubahan disimpan ke database dan dapat ditampilkan di halaman utama pengguna. Isian English
          boleh dikosongkan. Kalau teks Indonesia diubah, perbarui juga versi English-nya.
        </p>
      </header>

      {memuat && (
        <p role="status" className="mt-4 text-blue-700">
          Sedang mengambil data dari database...
        </p>
      )}

      <form onSubmit={handleSave} className="mt-6 space-y-6">
        {/* HERO */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6 shadow-sm">
          <h2 className="mb-5 border-l-4 border-orange-500 pl-3 text-xl font-bold text-blue-950">
            Hero
          </h2>

          <div className="mb-4 flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-slate-700" htmlFor="hero-judul">
              Judul
            </label>
            <input
              className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-800 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-400/20"
              id="hero-judul"
              type="text"
              maxLength={200}
              value={form.hero.judul}
              onChange={(e) =>
                handleHeroChange('judul', e.target.value)
              }
              required
            />
          </div>

          <div className="mb-4 flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-slate-700" htmlFor="hero-deskripsi">
              Deskripsi Singkat
            </label>
            <textarea
              className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-800 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-400/20"
              id="hero-deskripsi"
              rows="3"
              value={form.hero.deskripsi}
              onChange={(e) =>
                handleHeroChange('deskripsi', e.target.value)
              }
            />
          </div>

          <IsianInggris
            label="Judul"
            value={form.hero.judul_en}
            onChange={(v) => handleHeroChange('judul_en', v)}
          />
          <IsianInggris
            label="Deskripsi Singkat"
            rows={3}
            value={form.hero.deskripsi_en}
            onChange={(v) => handleHeroChange('deskripsi_en', v)}
          />

          <div className="mb-4 flex flex-col gap-1.5"> <label className="text-sm font-semibold text-slate-700" htmlFor="hero-gambar">
              Foto Hero
            </label>

            <input
              className="w-full cursor-pointer rounded-lg border border-dashed border-slate-300 bg-slate-50 p-3 text-sm text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-blue-700 file:px-4 file:py-2 file:font-semibold file:text-white"
              id="hero-gambar"
              type="file"
              accept="image/*"
              onChange={(e) =>
                handleHeroImageUpload(e.target.files[0])
              }
            />

            {form.hero.gambar && (
              <div className="mt-3 flex flex-wrap items-end gap-4">
                <img
                  src={
                    form.hero.gambar.startsWith('http')
                      ? form.hero.gambar
                      : `http://localhost:3000${form.hero.gambar}`
                  }
                  alt="Preview gambar Hero"
                  className="max-h-48 rounded-xl border border-slate-200 object-contain"
                />

                <button
                  type="button"
                  className="rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                  onClick={() => handleHeroChange('gambar', '')}
                >
                  Hapus gambar
                </button>
              </div>
            )}
          </div>
        </section>

        {/* FITUR */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6 shadow-sm">
          <h2 className="mb-5 border-l-4 border-orange-500 pl-3 text-xl font-bold text-blue-950">
            Fitur Utama
          </h2>

          <div className="grid gap-4 md:grid-cols-2">
            {form.fitur.map((item, index) => (
              <article
                className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                key={`fitur-${index}`}
              >
                <h3 className="mb-3 font-bold text-blue-700">
                  Kartu {index + 1}
                </h3>

                <div className="mb-4 flex flex-col gap-1.5">
                  <label
                    className="text-sm font-semibold text-slate-700"
                    htmlFor={`fitur-judul-${index}`}
                  >
                    Judul
                  </label>
                  <input
                    className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-800 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-400/20"
                    id={`fitur-judul-${index}`}
                    type="text"
                    maxLength={200}
                    value={item.judul}
                    onChange={(e) =>
                      handleCardChange(
                        'fitur',
                        index,
                        'judul',
                        e.target.value
                      )
                    }
                  />
                </div>

                <div className="mb-4 flex flex-col gap-1.5">
                  <label
                    className="text-sm font-semibold text-slate-700"
                    htmlFor={`fitur-keterangan-${index}`}
                  >
                    Keterangan
                  </label>
                  <textarea
                    className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-800 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-400/20"
                    id={`fitur-keterangan-${index}`}
                    rows="2"
                    value={item.keterangan}
                    onChange={(e) =>
                      handleCardChange(
                        'fitur',
                        index,
                        'keterangan',
                        e.target.value
                      )
                    }
                  />
                </div>
                <IsianInggris
                  label="Judul"
                  value={item.judul_en}
                  onChange={(v) => handleCardChange('fitur', index, 'judul_en', v)}
                />
                <IsianInggris
                  label="Keterangan"
                  rows={2}
                  value={item.keterangan_en}
                  onChange={(v) => handleCardChange('fitur', index, 'keterangan_en', v)}
                />
              </article>
            ))}
          </div>
        </section>

        {/* LANGKAH PENGGUNAAN */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6 shadow-sm">
          <h2 className="mb-5 border-l-4 border-orange-500 pl-3 text-xl font-bold text-blue-950">
            Langkah Penggunaan
          </h2>

          <div className="grid gap-4 md:grid-cols-2">
            {form.langkah.map((item, index) => (
              <article
                className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                key={`langkah-${index}`}
              >
                <h3 className="mb-3 font-bold text-blue-700">
                  {String(index + 1).padStart(2, '0')}
                </h3>

                <div className="mb-4 flex flex-col gap-1.5">
                  <label
                    className="text-sm font-semibold text-slate-700"
                    htmlFor={`langkah-judul-${index}`}
                  >
                    Judul
                  </label>
                  <input
                    className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-800 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-400/20"
                    id={`langkah-judul-${index}`}
                    type="text"
                    maxLength={200}
                    value={item.judul}
                    onChange={(e) =>
                      handleCardChange(
                        'langkah',
                        index,
                        'judul',
                        e.target.value
                      )
                    }
                  />
                </div>

                <div className="mb-4 flex flex-col gap-1.5">
                  <label
                    className="text-sm font-semibold text-slate-700"
                    htmlFor={`langkah-keterangan-${index}`}
                  >
                    Keterangan
                  </label>
                  <textarea
                    className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-800 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-400/20"
                    id={`langkah-keterangan-${index}`}
                    rows="2"
                    value={item.keterangan}
                    onChange={(e) =>
                      handleCardChange(
                        'langkah',
                        index,
                        'keterangan',
                        e.target.value
                      )
                    }
                  />
                </div>
                <IsianInggris
                  label="Judul"
                  value={item.judul_en}
                  onChange={(v) => handleCardChange('langkah', index, 'judul_en', v)}
                />
                <IsianInggris
                  label="Keterangan"
                  rows={2}
                  value={item.keterangan_en}
                  onChange={(v) => handleCardChange('langkah', index, 'keterangan_en', v)}
                />
              </article>
            ))}
          </div>
        </section>

        {/* KONTAK */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6 shadow-sm">
          <h2 className="mb-5 border-l-4 border-orange-500 pl-3 text-xl font-bold text-blue-950">
            Footer dan Kontak
          </h2>

          <div className="mb-4 flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-slate-700" htmlFor="footer-judul">
              Judul Footer
            </label>
            <input
              className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-800 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-400/20"
              id="footer-judul"
              type="text"
              value={form.kontak.judul || ''}
              onChange={(e) =>
                handleContactChange('judul', e.target.value)
              }
            />
          </div>

          <IsianInggris
            label="Judul Footer"
            value={form.kontak.judul_en}
            onChange={(v) => handleContactChange('judul_en', v)}
          />

          <div className="mb-4 flex flex-col gap-1.5"> <label className="text-sm font-semibold text-slate-700" htmlFor="footer-deskripsi">
              Deskripsi Footer
            </label>
            <textarea
              className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-800 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-400/20"
              id="footer-deskripsi"
              rows={3}
              value={form.kontak.deskripsi || ''}
              onChange={(e) =>
                handleContactChange('deskripsi', e.target.value)
              }
            />
          </div>

          <div className="grid gap-x-4 md:grid-cols-2">
            <div className="mb-4 flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-slate-700" htmlFor="kontak-email">
                Email
              </label>
              <input
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-800 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-400/20"
                id="kontak-email"
                type="email"
                value={form.kontak.email || ''}
                onChange={(e) =>
                  handleContactChange('email', e.target.value)
                }
              />
            </div>

            <div className="mb-4 flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-slate-700" htmlFor="kontak-instagram">
                Instagram
              </label>
              <input
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-800 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-400/20"
                id="kontak-instagram"
                type="text"
                value={form.kontak.instagram || ''}
                onChange={(e) =>
                  handleContactChange('instagram', e.target.value)
                }
              />
            </div>

            <div className="mb-4 flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-slate-700" htmlFor="kontak-whatsapp">
                Telepon / WhatsApp
              </label>
              <input
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-800 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-400/20"
                id="kontak-whatsapp"
                type="text"
                value={form.kontak.whatsapp || ''}
                onChange={(e) =>
                  handleContactChange('whatsapp', e.target.value)
                }
              />
            </div>

            <div className="mb-4 flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-slate-700" htmlFor="kontak-youtube">
                YouTube
              </label>
              <input
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-800 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-400/20"
                id="kontak-youtube"
                type="text"
                value={form.kontak.youtube || ''}
                onChange={(e) =>
                  handleContactChange('youtube', e.target.value)
                }
              />
            </div>

            <div className="mb-4 flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-slate-700" htmlFor="kontak-alamat">
                Alamat
              </label>
              <textarea
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-800 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-400/20"
                id="kontak-alamat"
                rows={3}
                value={form.kontak.alamat || ''}
                onChange={(e) =>
                  handleContactChange('alamat', e.target.value)
                }
              />
            </div>

            <div className="mb-4 flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-slate-700" htmlFor="kontak-facebook">
                Facebook
              </label>
              <input
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-800 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-400/20"
                id="kontak-facebook"
                type="text"
                value={form.kontak.facebook || ''}
                onChange={(e) =>
                  handleContactChange('facebook', e.target.value)
                }
              />
            </div>
          </div>
        </section>

        {pesan && (
          <p
            className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-medium text-blue-800"
            role="status"
          >
            {pesan}
          </p>
        )}

        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
            onClick={handleCancel}
            disabled={menyimpan}
          >
            Batal
          </button>

          <button
            type="submit"
            className="rounded-lg bg-orange-500 px-5 py-2.5 font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
            disabled={memuat || menyimpan}
          >
            {memuat
              ? 'Memuat data...'
              : menyimpan
                ? 'Menyimpan...'
                : 'Simpan perubahan'}
          </button>
        </div>
      </form>
    </main>
  )
}