import { useEffect, useState } from 'react'
import { api } from '../api'
import { validasiKategori } from '../validasi'
import { DialogKonfirmasi, Field, PesanError } from '../komponen'

const KOSONG = { id: null, name: '', description: '' }

// CRUD kategori ancaman. Form yang sama dipakai untuk tambah dan edit.
export default function AdminKategori() {
  const [kategori, setKategori] = useState(null)
  const [form, setForm] = useState(KOSONG)
  const [errors, setErrors] = useState({})
  const [error, setError] = useState(null)
  const [akanDihapus, setAkanDihapus] = useState(null)

  function muat() {
    api('GET', '/categories').then((res) => setKategori(res.data)).catch(setError)
  }
  useEffect(muat, [])

  async function simpan(e) {
    e.preventDefault()
    const err = validasiKategori(form)
    setErrors(err)
    if (Object.keys(err).length) return
    setError(null)
    try {
      if (form.id) await api('PATCH', `/admin/categories/${form.id}`, form)
      else await api('POST', '/admin/categories', form)
      setForm(KOSONG)
      muat()
    } catch (e2) {
      setErrors(e2.fields || {})
      if (!e2.fields || !Object.keys(e2.fields).length) setError(e2)
    }
  }

  async function hapus() {
    const c = akanDihapus
    setAkanDihapus(null)
    setError(null)
    try {
      await api('DELETE', `/admin/categories/${c.id}`)
      muat()
    } catch (err) {
      setError(err) // misalnya 409: kategori masih dipakai
    }
  }

  function batal() {
    setForm(KOSONG)
    setErrors({})
  }

  return (
    <>
      <h1>Kelola kategori</h1>
      <p className="muted">Kategori yang masih dipakai laporan tidak bisa dihapus.</p>
      <PesanError error={error} />

      {kategori === null ? (
        !error && <p className="muted">Memuat kategori…</p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Nama</th><th>Deskripsi</th><th></th></tr></thead>
            <tbody>
              {kategori.map((c) => (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td className="muted">{c.description || '-'}</td>
                  <td>
                    <div className="actions-inline">
                      <button className="btn btn-sm" onClick={() => { setForm({ ...c, description: c.description || '' }); setErrors({}) }}>Edit</button>
                      <button className="btn btn-sm" onClick={() => setAkanDihapus(c)}>Hapus</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="card form-width">
        <h2 style={{ marginTop: 0 }}>{form.id ? `Edit kategori "${kategori?.find((c) => c.id === form.id)?.name}"` : 'Tambah kategori'}</h2>
        <form onSubmit={simpan} noValidate>
          <Field label="Nama" hint="3–100 karakter, tidak boleh sama dengan kategori lain." error={errors.name} htmlFor="name">
            <input id="name" className={`input ${errors.name ? 'invalid' : ''}`} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label="Deskripsi (opsional)" hint="Maksimal 500 karakter." error={errors.description} htmlFor="description">
            <textarea id="description" className={`input ${errors.description ? 'invalid' : ''}`} rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </Field>
          <div className="actions">
            {form.id ? <button type="button" className="btn" onClick={batal}>Batal</button> : <span />}
            <button className="btn btn-primary">{form.id ? 'Simpan perubahan' : 'Tambah kategori'}</button>
          </div>
        </form>
      </div>

      <DialogKonfirmasi
        buka={!!akanDihapus}
        judul={`Hapus kategori "${akanDihapus?.name}"?`}
        isi="Kategori akan hilang dari pilihan form laporan. Ini tidak bisa dibatalkan."
        labelAksi="Hapus kategori"
        onBatal={() => setAkanDihapus(null)}
        onSetuju={hapus}
      />
    </>
  )
}
