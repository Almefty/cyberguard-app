import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api'
import { cekUrl } from '../validasi'
import { CatatanBatasan, Ikon, ListLaporan, PesanError } from '../komponen'

// Singkatan kategori untuk "tabel ancaman" (gaya tabel periodik).
// Kategori baru buatan admin otomatis memakai 2 huruf pertama namanya.
const SIMBOL = {
  Phishing: 'Ph',
  Malware: 'Mw',
  'Online Scam': 'Sc',
  'Fake Online Store': 'Fs',
  Impersonation: 'Im',
  Other: 'Ot',
}
function simbol(nama) {
  return SIMBOL[nama] || nama.slice(0, 1).toUpperCase() + nama.slice(1, 2).toLowerCase()
}

// Ambil SEMUA laporan yang disetujui (semua halaman) untuk menghitung jumlah per kategori.
// Catatan: kalau datanya sudah banyak, sebaiknya backend menyediakan endpoint statistik publik.
async function ambilSemuaLaporan() {
  const pertama = await api('GET', '/reports?page=1')
  const { total, per_page } = pertama.pagination
  const jumlahHalaman = Math.ceil(total / per_page)
  const sisa = await Promise.all(
    Array.from({ length: Math.max(jumlahHalaman - 1, 0) }, (_, i) => api('GET', `/reports?page=${i + 2}`)),
  )
  return [pertama, ...sisa].flatMap((res) => res.data)
}

// Landing page: form cek URL, angka ringkas, tabel ancaman, laporan terbaru.
export default function Beranda() {
  const navigate = useNavigate()
  const [url, setUrl] = useState('')
  const [errorUrl, setErrorUrl] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const [laporan, setLaporan] = useState(null) // semua laporan yang disetujui, terbaru di atas
  const [kategori, setKategori] = useState([])

  useEffect(() => {
    Promise.all([ambilSemuaLaporan(), api('GET', '/categories')])
      .then(([semua, kat]) => {
        setLaporan(semua)
        setKategori(kat.data)
      })
      .catch(setError)
  }, [])

  async function periksa(e) {
    e.preventDefault()
    setError(null)
    const pesan = cekUrl(url) // validasi di browser dulu
    setErrorUrl(pesan)
    if (pesan) return

    setLoading(true)
    try {
      const res = await api('POST', '/scans', { url })
      navigate(`/scan/${res.data.id}`)
    } catch (err) {
      setErrorUrl(err.fields?.url || null)
      if (!err.fields?.url) setError(err)
    } finally {
      setLoading(false)
    }
  }

  const jumlahPerKategori = (id) => (laporan || []).filter((r) => r.category_id === id).length

  return (
    <>
      <h1 className="sr-only">Periksa URL mencurigakan</h1>

      <section className="hero">
        {/* 1. Form cek URL */}
        <div className="panel">
          <form className="cek" onSubmit={periksa} noValidate>
            <div className="logo" aria-hidden="true">
              <span className="atas">cyber</span>
              <span>guard</span>
            </div>
            <div className="form-cek">
              <label htmlFor="url">periksa URL mencurigakan</label>
              <input
                id="url"
                className={`input ${errorUrl ? 'invalid' : ''}`}
                placeholder="https://contoh.com/halaman"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                aria-describedby="petunjuk-url"
                aria-invalid={Boolean(errorUrl)}
              />
              {errorUrl && (
                <div className="error">
                  <Ikon nama="critical" /> {errorUrl}
                </div>
              )}
              <button className="tombol-bulat" disabled={loading}>
                {loading ? '…' : 'cek'}
              </button>
            </div>
          </form>
          <p className="petunjuk" id="petunjuk-url">
            URL dikirim ke VirusTotal. Jangan sertakan password, token, atau data pribadi.
          </p>
        </div>

        {/* 2. Angka ringkas */}
        <div className="panel statistik">
          <div className="stat">laporan<br />disetujui <b>{laporan ? laporan.length : '–'}</b></div>
          <div className="stat">kategori<br />ancaman <b>{kategori.length || '–'}</b></div>
        </div>

        {/* 3. Tabel ancaman: jumlah laporan per kategori */}
        <div>
          <p className="tabel-judul">tabel ancaman · jumlah laporan per kategori</p>
          <div className="tabel">
            {kategori.map((k) => {
              const n = jumlahPerKategori(k.id)
              return (
                <div key={k.id} className={`unsur ${n === 0 ? 'kosong' : ''}`} title={`${k.name}: ${n} laporan`}>
                  <span className="no">{n}</span>
                  <span className="sim">{simbol(k.name)}</span>
                  <span className="nama">{k.name}</span>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <p className="motto">pemeriksaan URL · laporan pengguna · tinjauan admin</p>

      <PesanError error={error} />

      <section className="card">
        <div className="kartu-kepala">
          <h2>Laporan terbaru</h2>
          <Link to="/laporan">lihat semua laporan</Link>
        </div>
        <p className="caption">Laporan yang sudah disetujui admin, terbaru di atas.</p>
        {laporan === null ? <p className="muted">Memuat laporan…</p> : <ListLaporan laporan={laporan.slice(0, 5)} />}
      </section>

      <CatatanBatasan
        judul="Yang perlu diketahui"
        poin={[
          'Tidak ada deteksi bukan berarti URL pasti aman.',
          'Hasil hanya berlaku untuk URL yang diperiksa, bukan seluruh website.',
          'Laporan berisi dugaan pelapor, bukan bukti. CyberGuard bukan layanan resmi pengaduan.',
        ]}
      />
    </>
  )
}
