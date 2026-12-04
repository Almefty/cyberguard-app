import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api'
import { validasiRegister } from '../validasi'
import { Field, PesanError } from '../komponen'

export default function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', password: '', konfirmasi: '' })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const ubah = (nama) => (e) => setForm({ ...form, [nama]: e.target.value })
  const kelas = (nama) => `input ${errors[nama] ? 'invalid' : ''}`

  async function kirim(e) {
    e.preventDefault()
    const err = validasiRegister(form)
    setErrors(err)
    if (Object.keys(err).length) return

    setLoading(true)
    setError(null)
    try {
      await api('POST', '/auth/register', form)
      navigate('/login', { state: { pesan: 'Akun berhasil dibuat. Silakan masuk.' } })
    } catch (e2) {
      setErrors(e2.fields || {})
      if (!e2.fields || !Object.keys(e2.fields).length) setError(e2)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="narrow">
      <h1>Daftar akun</h1>
      <p className="muted">Akun diperlukan untuk mengirim laporan. Memeriksa URL dan membaca laporan tidak perlu akun.</p>
      <PesanError error={error} />
      <form onSubmit={kirim} noValidate>
        <Field label="Username" hint="3–50 karakter: huruf, angka, atau garis bawah. Terlihat publik di laporanmu." error={errors.username} htmlFor="username">
          <input id="username" className={kelas('username')} autoComplete="username" value={form.username} onChange={ubah('username')} />
        </Field>
        <Field label="Password" hint="Minimal 8 karakter." error={errors.password} htmlFor="password">
          <input id="password" type="password" className={kelas('password')} autoComplete="new-password" value={form.password} onChange={ubah('password')} />
        </Field>
        <Field label="Ulangi password" error={errors.konfirmasi} htmlFor="konfirmasi">
          <input id="konfirmasi" type="password" className={kelas('konfirmasi')} autoComplete="new-password" value={form.konfirmasi} onChange={ubah('konfirmasi')} />
        </Field>
        <button className="btn btn-primary" disabled={loading}>{loading ? 'Memproses…' : 'Buat akun'}</button>
      </form>
      <p style={{ marginTop: 24 }}>Sudah punya akun? <Link to="/login">Masuk</Link></p>
    </div>
  )
}
