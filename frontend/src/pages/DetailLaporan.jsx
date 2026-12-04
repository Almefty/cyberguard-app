import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api'
import { Disclaimer, PesanError, formatWaktu } from '../komponen'

// Detail satu laporan yang disetujui (publik).
export default function DetailLaporan() {
  const { id } = useParams()
  const [r, setR] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    api('GET', `/reports/${id}`).then((res) => setR(res.data)).catch(setError)
  }, [id])

  if (error) return <PesanError error={error} />
  if (!r) return <p className="muted">Memuat laporan…</p>

  return (
    <>
      <h1>{r.title}</h1>
      <dl className="datalist">
        {/* URL sengaja ditampilkan sebagai teks, bukan link */}
        <dt>URL yang dilaporkan</dt>
        <dd><code>{r.reported_url}</code></dd>
        <dt>Hostname</dt>
        <dd><Link to={`/website/${encodeURIComponent(r.domain)}`}>{r.domain}</Link></dd>
        <dt>Kategori</dt>
        <dd>{r.category_name}</dd>
        <dt>Dilaporkan oleh</dt>
        <dd>{r.username}</dd>
        <dt>Disetujui</dt>
        <dd>{formatWaktu(r.published_at)}</dd>
      </dl>
      {/* React otomatis meng-escape teks, jadi HTML di deskripsi tidak dijalankan */}
      <p style={{ whiteSpace: 'pre-wrap' }}>{r.description}</p>
      <Disclaimer />
    </>
  )
}
