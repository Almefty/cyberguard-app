import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { api } from '../api'
import { Disclaimer, Halaman, ListLaporan, PesanError } from '../komponen'

// Semua laporan yang disetujui untuk satu hostname (pengelompokan per hostname, FR-08).
export default function Website() {
  const { domain } = useParams()
  const [page, setPage] = useState(1)
  const [res, setRes] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    api('GET', `/websites/${encodeURIComponent(domain)}/reports?page=${page}`).then(setRes).catch(setError)
  }, [domain, page])

  return (
    <>
      <h1>Laporan untuk {domain}</h1>
      <p className="caption">
        Hanya laporan untuk hostname ini persis. Subdomain lain (misalnya www.{domain.replace(/^www\./, '')}) dihitung terpisah.
      </p>
      <Disclaimer />
      <PesanError error={error} />
      {res === null ? !error && <p className="muted">Memuat laporan…</p> : <ListLaporan laporan={res.data} kosong="Belum ada laporan yang disetujui untuk hostname ini." />}
      <Halaman pagination={res?.pagination} onPindah={setPage} />
    </>
  )
}
