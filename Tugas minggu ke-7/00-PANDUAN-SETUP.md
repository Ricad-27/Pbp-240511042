# Panduan Setup — Pertemuan 6 (Praktikum 5, 6, 7)

Kerjakan **sekali saja** sebelum mulai praktikum. Urutannya:

1. Node.js
2. Postman (atau alternatif)
3. MongoDB Atlas (untuk Praktikum 7)

> Tampilan website (terutama MongoDB Atlas) kadang berubah. Kalau nama menu
> sedikit berbeda dari panduan ini, cari menu yang fungsinya sama.

---

## 1. Node.js

Dibutuhkan untuk Praktikum 5 (React/Vite), 6, dan 7 (Express).

1. Buka https://nodejs.org lalu unduh versi **LTS**.
2. Install dengan pengaturan default (Next → Next → Finish).
3. **Tutup dan buka ulang** VS Code / terminal.
4. Cek di terminal:

```bash
node -v     # contoh: v22.x.x  (minimal v18)
npm -v
git --version
```

Kalau `node` tidak dikenali, restart laptop lalu cek lagi.

---

## 2. Postman (untuk menguji API)

1. Unduh di https://www.postman.com/downloads/ lalu install.
2. Login/daftar akun gratis (atau pilih *Skip and go to the app* kalau tersedia).
3. Cara membuat request:
   - Klik **New → HTTP** (atau tanda `+` pada tab).
   - Pilih method (GET/POST/PUT/DELETE) dan isi URL.
   - Untuk POST/PUT: tab **Body** → pilih **raw** → ubah tipe ke **JSON** → isi JSON.
   - Klik **Send**.
4. Screenshot harus memperlihatkan **method + URL, body (kalau ada), dan response beserta status code**.

**Alternatif tanpa install:** ekstensi **Thunder Client** di VS Code
(Extensions → cari "Thunder Client"), cara pakainya mirip.
Tanyakan dosen apakah boleh, atau pakai Postman supaya aman.

---

## 3. MongoDB Atlas (untuk Praktikum 7)

### 3.1 Daftar akun
1. Buka https://www.mongodb.com/cloud/atlas lalu klik **Try Free**.
2. Daftar dengan email atau akun Google, lalu verifikasi email.

### 3.2 Buat cluster gratis
1. Pilih **Create a deployment** (atau **Build a Database**).
2. Pilih paket **M0 / Free**.
3. Provider bebas (AWS). Region pilih yang terdekat, mis. **Singapore** bila tersedia.
4. Nama cluster boleh default (`Cluster0`). Klik **Create**.

### 3.3 Buat Database User
Ini akun yang dipakai **aplikasi** untuk login ke database (bukan akun Atlas Anda).
1. Menu **Security → Database Access → Add New Database User**.
2. Authentication: **Password**. Isi username, mis. `pbpuser`.
3. Password: pakai **huruf dan angka saja** (hindari simbol seperti `@ : / ? #`
   karena merusak connection string). Catat password-nya.
4. Privileges: **Read and write to any database**. Klik **Add User**.

### 3.4 Izinkan akses jaringan
1. Menu **Security → Network Access → Add IP Address**.
2. Klik **Allow Access From Anywhere** (mengisi `0.0.0.0/0`) lalu **Confirm**.
   (Khusus untuk development/praktikum; jangan dipakai di produksi.)
3. Tunggu statusnya **Active**.

### 3.5 Ambil connection string
1. Menu **Database → Clusters** → klik **Connect** pada cluster Anda.
2. Pilih **Drivers** (Node.js).
3. Salin connection string, bentuknya:

```
mongodb+srv://pbpuser:<db_password>@cluster0.abcde.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
```

4. Ubah menjadi:
   - ganti `<db_password>` dengan password asli (tanpa tanda `<` `>`),
   - **tambahkan nama database `pbp_db`** tepat sebelum tanda `?`:

```
mongodb+srv://pbpuser:PASSWORD@cluster0.abcde.mongodb.net/pbp_db?retryWrites=true&w=majority&appName=Cluster0
```

5. String inilah yang ditempel ke file `.env` di Praktikum 7.

### 3.6 Masalah umum

| Pesan error | Penyebab | Solusi |
| :-- | :-- | :-- |
| `bad auth` / `Authentication failed` | Username/password salah | Cek ulang; buat ulang user bila perlu. Pastikan tidak ada `<` `>`. |
| `Could not connect ... IP not whitelisted` / timeout | IP belum diizinkan | Cek Network Access berisi `0.0.0.0/0` dan statusnya Active. |
| `querySrv ECONNREFUSED` / `ENOTFOUND` | DNS jaringan tidak bisa membaca alamat `mongodb+srv` | Ganti DNS laptop ke `8.8.8.8` / `1.1.1.1`, atau pindah jaringan (mis. hotspot HP), lalu coba lagi. |
| `MONGODB_URI` undefined | File `.env` belum dibuat / salah nama | Pastikan namanya persis `.env` dan ada di folder `praktikum-7`. |

---

## Checklist sebelum mulai

- [ ] `node -v` dan `npm -v` jalan
- [ ] Postman (atau Thunder Client) terpasang
- [ ] Akun Atlas + cluster M0 dibuat
- [ ] Database user dibuat (username + password dicatat)
- [ ] Network Access `0.0.0.0/0` aktif
- [ ] Connection string sudah diberi `/pbp_db` dan password asli
