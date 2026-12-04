import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../Layout'
import { Field, Notice, PesanError } from '../komponen'

export default function Login() {
  const { muatUlang } = useAuth()
  const navigate = useNavigate()
  const lokasi = useLocation()
  const [form, setForm] = useState({ username: '', password: '' })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  async function kirim(e) {
    e.preventDefault()
    const err = {}
    if (!form.username) err.username = 'Isi username.'
    if (!form.password) err.password = 'Isi password.'
    setErrors(err)
    if (Object.keys(err).length) return

    setLoading(true)
    setError(null)
    try {
      const res = await api('POST', '/auth/login', form)
      await muatUlang()
      const tujuan = lokasi.state?.dari || (res.data.role === 'admin' ? '/admin' : '/saya/laporan')
      navigate(tujuan)
    } catch (e2) {
      setError(e2)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="narrow">
      <h1>Masuk</h1>
      {lokasi.state?.pesan && <Notice nada="positive">{lokasi.state.pesan}</Notice>}
      <PesanError error={error} />
      <form onSubmit={kirim} noValidate>
        <Field label="Username" error={errors.username} htmlFor="username">
          <input id="username" className={`input ${errors.username ? 'invalid' : ''}`} autoComplete="username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
        </Field>
        <Field label="Password" error={errors.password} htmlFor="password">
          <input id="password" type="password" className={`input ${errors.password ? 'invalid' : ''}`} autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </Field>
        <button className="btn btn-primary" disabled={loading}>{loading ? 'Memproses…' : 'Masuk'}</button>
      </form>
      <p style={{ marginTop: 24 }}>Belum punya akun? <Link to="/register">Daftar akun baru</Link></p>
    </div>
  )
}
