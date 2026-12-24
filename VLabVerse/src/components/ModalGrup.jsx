import { useEffect, useState } from 'react'
import ModalBase, { Field, inputCls } from './ModalBase'

const KOSONG = { name: '', desc: '' }

export default function ModalGrup({ open, initial, onClose, onSave }) {
  const [form, setForm] = useState(KOSONG)
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      setForm(initial ? { name: initial.name, desc: initial.desc } : KOSONG)
      setError('')
    }
  }, [open, initial])

  const handleSave = () => {
    if (!form.name.trim()) return setError('Nama wajib diisi')
    onSave({ name: form.name.trim(), desc: form.desc })
  }

  return (
    <ModalBase open={open} title={initial ? 'Ubah Grup' : 'Tambah Grup Baru'} onClose={onClose} onSave={handleSave}>
      <Field id="grup-nama" label="Nama grup" error={error}>
        <input
          id="grup-nama"
          autoFocus
          value={form.name}
          onChange={(e) => {
            setError('')
            setForm({ ...form, name: e.target.value })
          }}
          className={inputCls(error)}
        />
      </Field>

      <Field id="grup-desc" label="Deskripsi singkat (opsional)">
        <input
          id="grup-desc"
          value={form.desc}
          onChange={(e) => setForm({ ...form, desc: e.target.value })}
          className={inputCls()}
        />
      </Field>
    </ModalBase>
  )
}