import { Fragment, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { DialogKonfirmasi, Halaman, PesanError, StatusBadge, formatWaktu } from '../komponen'

const FILTER = [
  ['pending', 'Menunggu tinjauan'],
  ['approved', 'Disetujui'],
  ['rejected', 'Ditolak'],
  ['', 'Semua'],
]

// Kelola semua laporan: filter status, setujui/tolak, edit, hapus.
export default function AdminLaporan() {
  const [status, setStatus] = useState('pending')
  const [page, setPage] = useState(1)
  const [res, setRes] = useState(null)
  const [error, setError] = useState(null)
  const [dibuka, setDibuka] = useState(null) // id laporan yang isinya sedang ditampilkan
  const [akanDihapus, setAkanDihapus] = useState(null)

  function muat() {
    api('GET', `/admin/reports?status=${status}&page=${page}`).then(setRes).catch(setError)
  }
  useEffect(muat, [status, page])

  async function aksi(method, path) {
    setError(null)
    try {
      await api(method, path)
      muat()
    } catch (err) {
      setError(err)
    }
  }

  async function hapus() {
    const r = akanDihapus
    setAkanDihapus(null)
    await aksi('DELETE', `/admin/reports/${r.id}`)
  }

  return (
    <>
      <div className="page-head">
        <h1>Tinjau laporan</h1>
        <Link to="/admin/laporan/baru" className="btn">Buat laporan</Link>
      </div>

      <div className="tabs" role="tablist">
        {FILTER.map(([nilai, label]) => (
          <button key={label} role="tab" aria-selected={status === nilai} className={status === nilai ? 'active' : ''} onClick={() => { setStatus(nilai); setPage(1) }}>
            {label}
          </button>
        ))}
      </div>

      <PesanError error={error} />
      {res === null ? (
        !error && <p className="muted">Memuat laporan…</p>
      ) : res.data.length === 0 ? (
        <p className="muted">Tidak ada laporan dengan status ini.</p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Judul</th><th>Hostname</th><th>Kategori</th><th>Pelapor</th><th>Status</th><th>Dibuat</th><th></th></tr>
            </thead>
            <tbody>
              {res.data.map((r) => (
                <Fragment key={r.id}>
                  <tr>
                    <td>
                      <button className="btn-quiet btn btn-sm" style={{ padding: 0, minHeight: 0, textAlign: 'left' }} aria-expanded={dibuka === r.id} onClick={() => setDibuka(dibuka === r.id ? null : r.id)}>
                        {r.title}
                      </button>
                    </td>
                    <td>{r.domain}</td>
                    <td>{r.category_name}</td>
                    <td>{r.username}</td>
                    <td><StatusBadge status={r.status} /></td>
                    <td>{formatWaktu(r.created_at)}</td>
                    <td>
                      <div className="actions-inline">
                        {r.status !== 'approved' && <button className="btn btn-sm btn-primary" onClick={() => aksi('POST', `/admin/reports/${r.id}/approve`)}>Setujui</button>}
                        {r.status !== 'rejected' && <button className="btn btn-sm" onClick={() => aksi('POST', `/admin/reports/${r.id}/reject`)}>Tolak</button>}
                        <Link to={`/admin/laporan/${r.id}/edit`} className="btn btn-sm">Edit</Link>
                        <button className="btn btn-sm" onClick={() => setAkanDihapus(r)}>Hapus</button>
                      </div>
                    </td>
                  </tr>
                  {dibuka === r.id && (
                    <tr className="detail">
                      <td colSpan={7}>
                        <div><code>{r.reported_url}</code></div>
                        <div style={{ whiteSpace: 'pre-wrap', marginTop: 4 }}>{r.description}</div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Halaman pagination={res?.pagination} onPindah={setPage} />
      <p className="caption">Klik judul untuk membaca isi laporan sebelum menyetujui. Terbaru di atas.</p>

      <DialogKonfirmasi
        buka={!!akanDihapus}
        judul={`Hapus laporan "${akanDihapus?.title}"?`}
        isi={`Laporan milik ${akanDihapus?.username} akan dihapus permanen. Ini tidak bisa dibatalkan.`}
        labelAksi="Hapus laporan"
        onBatal={() => setAkanDihapus(null)}
        onSetuju={hapus}
      />
    </>
  )
}
