# Golang Products API

REST API sederhana untuk CRUD `products` menggunakan Gin, `database/sql`, dan MySQL.

## Struktur

```
cmd/api/                 entrypoint + graceful shutdown
internal/config/         baca konfigurasi dari environment
internal/database/       koneksi & pool MySQL
internal/model/          struct dan request DTO
internal/repository/     query SQL
internal/handler/        handler HTTP
internal/router/         definisi route
migrations/              skema database
```

## Prasyarat

- Go 1.22+
- MySQL 8+

## Setup

1. Salin file environment lalu sesuaikan kredensial:

   ```bash
   cp .env.example .env
   ```

2. Buat database (sesuaikan dengan `DB_NAME`):

   ```sql
   CREATE DATABASE golang_ex CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

3. Jalankan migration:

   ```bash
   mysql -u root -p golang_ex < migrations/001_create_products.sql
   ```

4. Unduh dependensi dan jalankan:

   ```bash
   go mod tidy
   go run ./cmd/api
   ```

Server berjalan di `http://localhost:8080` (ubah lewat `APP_PORT`).

## Endpoint

| Method | Path                  | Deskripsi          |
|--------|-----------------------|--------------------|
| GET    | `/health`             | Cek koneksi DB     |
| POST   | `/api/v1/products`    | Buat product       |
| GET    | `/api/v1/products`    | List product       |
| GET    | `/api/v1/products/:id`| Detail product     |
| PUT    | `/api/v1/products/:id`| Update product     |
| DELETE | `/api/v1/products/:id`| Hapus product      |

## Contoh

```bash
# Create
curl -X POST http://localhost:8080/api/v1/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Kopi","price":25000,"stock":10}'

# List
curl http://localhost:8080/api/v1/products

# Detail
curl http://localhost:8080/api/v1/products/1

# Update
curl -X PUT http://localhost:8080/api/v1/products/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"Kopi Susu","price":28000,"stock":8}'

# Delete
curl -X DELETE http://localhost:8080/api/v1/products/1
```

## Bruno Collection

Koleksi request siap pakai ada di folder `bruno/`. Buka Bruno lalu **Open Collection** dan pilih folder tersebut, kemudian pilih environment **Local**.

- `Health` — cek koneksi DB
- `Products/Create Product` — otomatis menyimpan `id` hasil create ke variable `productId`
- `Products/List Products`
- `Products/Get Product` — memakai `{{productId}}`
- `Products/Update Product`
- `Products/Delete Product`

Ubah `baseUrl` di `bruno/environments/Local.bru` bila port berbeda.

## Build

```bash
go build -o bin/api ./cmd/api
```
