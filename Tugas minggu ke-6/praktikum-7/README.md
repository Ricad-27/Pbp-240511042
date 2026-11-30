# Praktikum 7 — Integrasi Express + MongoDB Atlas (LKP 4B)

REST API `items` yang menyimpan data permanen di **MongoDB Atlas** memakai
**Mongoose**. Pengembangan dari Praktikum 6 (yang masih in-memory).

## Persiapan

1. Selesaikan setup MongoDB Atlas di `../00-PANDUAN-SETUP.md` (bagian 3).
2. Salin `.env.example` menjadi `.env`, lalu isi `MONGODB_URI` dengan
   connection string Anda.

```bash
cp .env.example .env     # Windows: copy .env.example .env
npm install
npm run dev
```

Berhasil jika terminal menampilkan:

```
✅ MongoDB terhubung
🚀 Server: http://localhost:3000
```

> `.env` berisi password database dan **tidak boleh di-commit**
> (sudah masuk `.gitignore`).

## Struktur

```
praktikum-7/
├── .env              # rahasia, tidak di-commit
├── .env.example      # contoh isi .env
├── .gitignore
├── package.json
├── server.js         # koneksi MongoDB + start server
├── models/Item.js    # schema & validasi
└── routes/items.js   # endpoint CRUD
```

## Schema Item

| Field      | Tipe   | Aturan                                  |
| :--------- | :----- | :-------------------------------------- |
| `nama`     | String | wajib                                   |
| `harga`    | Number | wajib, minimal 0                        |
| `kategori` | String | default `"umum"`                        |
| `_id`, `createdAt`, `updatedAt` | otomatis | dibuat MongoDB/Mongoose |

## Dokumentasi Endpoint

Base URL: `http://localhost:3000`

| Method | Endpoint         | Deskripsi           | Body (JSON)                              | Status |
| :----- | :--------------- | :------------------ | :--------------------------------------- | :----- |
| GET    | `/api/items`     | Semua item (terbaru dulu) | -                                  | 200    |
| GET    | `/api/items/:id` | Satu item           | -                                        | 200 / 404 / 400 |
| POST   | `/api/items`     | Tambah item         | `{ "nama": "...", "harga": 0, "kategori"?: "..." }` | 201 / 400 |
| PUT    | `/api/items/:id` | Ubah item           | field yang ingin diubah                  | 200 / 404 / 400 |
| DELETE | `/api/items/:id` | Hapus item          | -                                        | 200 / 404 / 400 |

`:id` adalah `_id` dari MongoDB (24 karakter heksadesimal), bukan angka 1, 2, 3.

### Contoh

**POST**

```
POST http://localhost:3000/api/items
Content-Type: application/json

{ "nama": "Laptop", "harga": 8000000, "kategori": "elektronik" }
```

Response (201):

```json
{
  "sukses": true,
  "data": {
    "_id": "665f1c...",
    "nama": "Laptop",
    "harga": 8000000,
    "kategori": "elektronik",
    "createdAt": "2026-...",
    "updatedAt": "2026-...",
    "__v": 0
  }
}
```

### Kasus Error

| Request | Hasil |
| :-- | :-- |
| `POST` tanpa `nama` | 400 `Nama wajib diisi` (validasi Mongoose) |
| `POST` dengan `harga` negatif | 400 `Harga tidak boleh negatif` |
| `GET /api/items/abc` | 400 `ID tidak valid` |
| `GET` dengan `_id` valid tapi tidak ada | 404 `Tidak ditemukan` |

## Pengujian

Ulangi 5 pengujian Postman seperti Praktikum 6 (GET all, GET by id, POST,
PUT, DELETE), lalu cek:

- [ ] Restart server → data **tetap ada** (persisten)
- [ ] `_id` dibuat otomatis oleh MongoDB
- [ ] `createdAt` & `updatedAt` otomatis muncul

## Screenshot (folder `screenshots/`)

1. `01-get-all.png` … `05-delete.png` (Postman)
2. `06-atlas-collection.png` — MongoDB Atlas: **Database → Browse Collections →
   `pbp_db` → `items`** berisi data.
