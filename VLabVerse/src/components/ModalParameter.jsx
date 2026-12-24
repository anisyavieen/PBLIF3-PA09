import { useEffect, useState } from 'react'
import ModalBase, { Field, inputCls } from './ModalBase'
import { batasiDesimal, rapikan, KODE_BAWAAN } from './AturanParameter'

const KOSONG = { name: '', desc: '', min: '', def: '', max: '', unit: '', dec: '2' }

export default function ModalParameter({ open, initial, validasi, onClose, onSave }) {
  const [form, setForm] = useState(KOSONG)
  const [errors, setErrors] = useState({})

  const tetap = initial?.kode ? KODE_BAWAAN[initial.kode] : null

  useEffect(() => {
    if (!open) return
    const bawaan = initial?.kode ? KODE_BAWAAN[initial.kode] : null
    setForm(
      initial
        ? {
            name: initial.name,
            desc: initial.desc,
            min: initial.min,
            def: initial.def,
            max: initial.max,
            unit: bawaan ? bawaan.satuan : initial.unit ?? '',
            dec: bawaan ? bawaan.desimal : initial.dec ?? '2',
          }
        : KOSONG
    )
    setErrors({})
  }, [open, initial])

  const ubah = (key) => (e) => {
    let v = e.target.value
    if (key === 'min' || key === 'def' || key === 'max') v = batasiDesimal(v, form.dec)
    setForm({ ...form, [key]: v })
    setErrors({ ...errors, [key]: undefined })
  }

  const handleSave = () => {
    const dec = tetap ? tetap.desimal : String(form.dec).trim()
    const bersih = {
      ...form,
      name: form.name.trim(),
      unit: tetap ? tetap.satuan : form.unit.trim(),
      dec,
      min: rapikan(form.min, dec),
      def: rapikan(form.def, dec),
      max: rapikan(form.max, dec),
    }
    const e = validasi(bersih)
    if (Object.keys(e).length > 0) {
      setForm(bersih)
      return setErrors(e)
    }
    onSave(bersih)
  }

  const angka = (label, key) => (
    <Field id={`param-${key}`} label={label} error={errors[key]}>
      <input
        id={`param-${key}`}
        inputMode="decimal"
        value={form[key]}
        onChange={ubah(key)}
        className={inputCls(errors[key])}
      />
    </Field>
  )

  return (
    <ModalBase open={open} title={initial ? 'Ubah Parameter' : 'Tambah Parameter'} onClose={onClose} onSave={handleSave}>
      <Field id="param-nama" label="Nama parameter" error={errors.name}>
        <input id="param-nama" autoFocus value={form.name} onChange={ubah('name')} className={inputCls(errors.name)} />
      </Field>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {angka('Min', 'min')}
        {angka('Default', 'def')}
        {angka('Maks', 'max')}
      </div>

      <Field id="param-unit" label="Satuan" hint={tetap ? 'Terkunci, dipakai rumus' : ''}>
        <input
          id="param-unit"
          value={tetap && !form.unit ? 'Tanpa satuan' : form.unit}
          disabled={!!tetap}
          onChange={ubah('unit')}
          className={inputCls()}
        />
      </Field>

      <Field id="param-desc" label="Keterangan singkat">
        <textarea id="param-desc" rows={3} value={form.desc} onChange={ubah('desc')} className={inputCls()} />
      </Field>
    </ModalBase>
  )
}