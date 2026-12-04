# CyberGuard — Frontend

React + Vite + React Router, ditulis dalam JavaScript biasa (tanpa TypeScript) supaya mudah dijelaskan saat tanya jawab. Tampilan memakai satu file CSS sendiri (`src/styles.css`) tanpa framework CSS.

## Menjalankan

```bash
npm install
npm run dev
```

Buka http://localhost:5173. Akun demo: `admin` / `Admin1234*` (admin) dan `budi` / `Budi12345` (user).

## Mode mock

Backend Go belum ada, jadi `PAKAI_MOCK = true` di `src/config.js`. Semua data disimpan di localStorage browser oleh `src/mock.js`, dengan endpoint tiruan yang mengikuti `dokumentasi/ROUTES.md`. Hasil "VirusTotal" juga palsu: URL dengan kata seperti `login`, `promo`, atau `hadiah` dianggap berbahaya. Tombol **Reset data demo** di footer mengembalikan data awal.

Setelah backend siap, ubah `PAKAI_MOCK` menjadi `false`. Request ke `/api` akan diteruskan ke `http://localhost:8080` (lihat `vite.config.js`).

## Struktur

| File | Isi |
|---|---|
| `src/main.jsx` | Daftar route/halaman |
| `src/Layout.jsx` | Navbar, footer identitas, status login, pelindung halaman per role |
| `src/api.js` | Satu fungsi `api(method, path, body)` untuk semua request |
| `src/mock.js` | Backend tiruan (dihapus/tidak dipakai setelah backend jadi) |
| `src/validasi.js` | Aturan validasi form (URL, laporan, register, kategori) |
| `src/komponen.jsx` | Komponen kecil yang dipakai ulang (badge status, notice, field, dialog konfirmasi) |
| `src/styles.css` | Seluruh tampilan: warna, font, tombol, form, tabel |
| `src/fonts/`, `LICENSES/` | Font Atkinson Hyperlegible Mono dan lisensinya (SIL OFL) |
| `src/config.js` | Identitas mahasiswa untuk footer, saklar mock |
| `src/pages/` | Satu file per halaman |

## Aturan tampilan

Gaya "akademik x terminal": satu font monospace (Atkinson Hyperlegible Mono), panel abu bersudut bulat, garis putus-putus, dan satu warna merek. Komponennya ditulis sendiri. Prinsip yang dipakai:

- **Navy (`#1F3A68`) satu-satunya warna merek**: logo, tombol utama, judul, angka, tabel ancaman.
- **Merah, oranye, hijau hanya untuk status.** Merah = berbahaya/gagal/ditolak, oranye = mencurigakan, hijau = disetujui.
- **Merek tampil sebagai blok pekat; status tampil sebagai kotak pucat bergaris tepi.**
- **Status selalu ikon + kata**, tidak hanya warna, supaya tetap terbaca oleh orang buta warna.
- **Yang belum pasti ditandai garis putus-putus** (scan sedang dianalisis, laporan menunggu tinjauan).
- **Jangan mengklaim lebih dari yang diketahui.** Hasil "tidak berbahaya" sengaja tidak hijau, dan setiap hasil scan disertai sumber (VirusTotal + waktu analisis) serta catatan batasannya.
- **Hapus selalu lewat dialog konfirmasi** yang menyebut apa yang dihapus dan bahwa tindakan itu tidak bisa dibatalkan.
- **Tabel ancaman** di beranda: kategori laporan disusun seperti tabel periodik; kotak putus-putus = belum ada laporan.

## Catatan

- Ganti identitas NIM/Nama/Kelas di `src/config.js` sebelum demo.
- Validasi di browser hanya untuk kenyamanan; backend tetap wajib memvalidasi ulang.
- Hal yang belum diputuskan tim dan diasumsikan di sini:
  - endpoint `GET /websites/{domain}/reports` (usulan, belum ada di ROUTES.md);
  - aturan validasi register dan kategori;
  - polling otomatis memanggil `POST /scans/{id}/refresh`;
  - admin mengedit laporan tidak mengubah status;
  - jumlah per kategori di beranda dihitung dengan mengambil semua halaman `GET /reports` (sebaiknya nanti ada endpoint statistik publik).
