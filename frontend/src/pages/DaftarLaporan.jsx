import { useEffect, useState } from 'react'
import { api } from '../api'
import { Disclaimer, Halaman, ListLaporan, PesanError } from '../komponen'

// Daftar semua laporan yang sudah disetujui (publik).
export default function DaftarLaporan() {
  const [page, setPage] = useState(1)
  const [res, setRes] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    api('GET', `/reports?page=${page}`).then(setRes).catch(setError)
  }, [page])

  return (
    <>
      <h1>Laporan website mencurigakan</h1>
      <Disclaimer />
      <p className="caption">Terbaru di atas.</p>
      <PesanError error={error} />
      {res === null ? !error && <p className="muted">Memuat laporan…</p> : <ListLaporan laporan={res.data} />}
      <Halaman pagination={res?.pagination} onPindah={setPage} />
    </>
  )
}
