import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { DialogKonfirmasi, PesanError, StatusBadge, formatWaktu } from '../komponen'

// Laporan milik user yang sedang login, termasuk yang masih menunggu/ditolak.
export default function LaporanSaya() {
  const [laporan, setLaporan] = useState(null)
  const [error, setError] = useState(null)
  const [akanDihapus, setAkanDihapus] = useState(null)

  function muat() {
    api('GET', '/me/reports').then((res) => setLaporan(res.data)).catch(setError)
  }
  useEffect(muat, [])

  async function hapus() {
    const r = akanDihapus
    setAkanDihapus(null)
    try {
      await api('DELETE', `/me/reports/${r.id}`)
      muat()
    } catch (err) {
      setError(err)
    }
  }

  return (
    <>
      <div className="page-head">
        <h1>Laporan saya</h1>
        <Link to="/saya/laporan/baru" className="btn btn-primary">Buat laporan</Link>
      </div>
      <p className="muted">Laporan baru dan laporan yang diedit menunggu tinjauan admin sebelum tampil ke publik.</p>
      <PesanError error={error} />

      {laporan === null ? (
        !error && <p className="muted">Memuat laporan…</p>
      ) : laporan.length === 0 ? (
        <p className="muted">Kamu belum membuat laporan. Laporan yang kamu kirim akan muncul di sini beserta statusnya.</p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Judul</th><th>Hostname</th><th>Kategori</th><th>Status</th><th>Dibuat</th><th></th></tr>
            </thead>
            <tbody>
              {laporan.map((r) => (
                <tr key={r.id}>
                  <td>{r.title}</td>
                  <td>{r.domain}</td>
                  <td>{r.category_name}</td>
                  <td><StatusBadge status={r.status} /></td>
                  <td>{formatWaktu(r.created_at)}</td>
                  <td>
                    <div className="actions-inline">
                      <Link to={`/saya/laporan/${r.id}/edit`} className="btn btn-sm">Edit</Link>
                      <button className="btn btn-sm" onClick={() => setAkanDihapus(r)}>Hapus</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <DialogKonfirmasi
        buka={!!akanDihapus}
        judul={`Hapus laporan "${akanDihapus?.title}"?`}
        isi="Laporan akan hilang dari daftarmu dan dari halaman publik. Ini tidak bisa dibatalkan."
        labelAksi="Hapus laporan"
        onBatal={() => setAkanDihapus(null)}
        onSetuju={hapus}
      />
    </>
  )
}
