# Praktikum 6 — REST API Sederhana dengan Express (LKP 4A)

API CRUD untuk resource `items` dengan data disimpan di **array in-memory**
(data hilang saat server di-restart; database baru dipakai di Praktikum 7).

## Menjalankan

```bash
npm install
npm run dev      # development (nodemon, auto-restart)
# atau
npm start        # produksi biasa
```

Server berjalan di `http://localhost:3000`.

## Dokumentasi Endpoint

Base URL: `http://localhost:3000`

| Method | Endpoint         | Deskripsi            | Body (JSON)                     | Status sukses |
| :----- | :--------------- | :------------------- | :------------------------------ | :------------ |
| GET    | `/api/items`     | Ambil semua item     | -                               | 200           |
| GET    | `/api/items/:id` | Ambil satu item      | -                               | 200           |
| POST   | `/api/items`     | Tambah item baru     | `{ "nama": "...", "harga": 0 }` | 201           |
| PUT    | `/api/items/:id` | Ubah item            | `{ "nama"?, "harga"? }`         | 200           |
| DELETE | `/api/items/:id` | Hapus item           | -                               | 200           |

### Format Response

Sukses:

```json
{ "sukses": true, "data": { "id": 1, "nama": "Laptop", "harga": 8000000 } }
```

Gagal:

```json
{ "sukses": false, "pesan": "Item tidak ditemukan" }
```

### Status Code yang Digunakan

| Code | Kapan                                                   |
| :--- | :------------------------------------------------------ |
| 200  | Request berhasil (GET, PUT, DELETE)                     |
| 201  | Data berhasil dibuat (POST)                             |
| 400  | Input tidak valid (`nama`/`harga` kosong, harga bukan angka) |
| 404  | Item dengan `id` tersebut tidak ditemukan               |

### Contoh Request

**GET semua**

```
GET http://localhost:3000/api/items
```

**GET by id**

```
GET http://localhost:3000/api/items/1
```

**POST**

```
POST http://localhost:3000/api/items
Content-Type: application/json

{ "nama": "Keyboard", "harga": 300000 }
```

**PUT**

```
PUT http://localhost:3000/api/items/1
Content-Type: application/json

{ "harga": 7500000 }
```

**DELETE**

```
DELETE http://localhost:3000/api/items/2
```

### Contoh Kasus Error

| Request                                   | Hasil                                  |
| :---------------------------------------- | :------------------------------------- |
| `GET /api/items/99`                       | 404 `Item tidak ditemukan`             |
| `POST` dengan body `{ "nama": "X" }`      | 400 `nama dan harga wajib diisi`       |
| `POST` dengan `{ "nama": "X", "harga": "abc" }` | 400 `harga harus berupa angka`   |

## Screenshot Pengujian Postman

Letakkan 5 screenshot di folder `screenshots/`:

1. `01-get-all.png`
2. `02-get-by-id.png`
3. `03-post.png`
4. `04-put.png`
5. `05-delete.png`
