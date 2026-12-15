# BMI Tracker — MERN Stack

Aplikasi BMI Tracker hasil migrasi dari website revisi kelompok ke **React + Express + MongoDB**. Tampilan ungu-putih dan fitur utama dipertahankan: kalkulator publik, login/register, dashboard, grafik berat dan kalori, riwayat penimbangan, program diet/penggemuk, tracking makanan, checklist kebiasaan, dan profil.

## Status proyek

- Frontend React + Vite tersedia pada `frontend/`.
- Backend Express 5 tersedia pada `backend/`.
- MongoDB diakses melalui Mongoose.
- Autentikasi memakai session cookie HTTP-only yang disimpan di MongoDB, dengan proteksi CSRF.
- CRUD utama UTS: `weightLogs` (Create, Read, Update, Delete).
- Data demo browser Tahap 1 sudah digantikan dengan API. Akun demo `localStorage` lama tidak otomatis diimpor.

## Persyaratan

- Node.js 20.19+ (gunakan rilis LTS yang masih didukung).
- npm.
- MongoDB Community Server lokal **atau** MongoDB Atlas.

Express 5 memerlukan Node.js 18 atau lebih baru; Mongoose 9 menggunakan Node.js modern. Untuk proyek ini disarankan menggunakan Node.js LTS terbaru yang didukung. Referensi: [Express installation](https://expressjs.com/en/5x/starter/installing/) dan [Mongoose version support](https://mongoosejs.com/docs/version-support.html).

## 1. Instalasi backend
V
Buka terminal pertama pada folder proyek:

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

Buka `backend/.env`. Konfigurasi lokal bawaan:

```env
NODE_ENV=development
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
MONGODB_URI=mongodb://127.0.0.1:27017/bmi_tracker
SESSION_SECRET=ganti-dengan-secret-acak-minimal-32-karakter
SESSION_NAME=bmi.sid
```

Ganti `SESSION_SECRET` dengan string acak panjang minimal 32 karakter. Secret dapat dibuat di terminal dengan `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`, lalu salin hasilnya ke `.env`. Pastikan layanan MongoDB lokal sudah berjalan. Jika menggunakan MongoDB Atlas, ganti `MONGODB_URI` dengan connection string Atlas dan pastikan IP komputer diizinkan pada Network Access.

Jalankan backend:

```powershell
npm run dev
```

Backend berjalan di `http://localhost:5000`. Tes:

```text
http://localhost:5000/api/health
```

Respons yang diharapkan: `{"ok":true,"service":"BMI Tracker API","database":"connected"}`.

## 2. Instalasi frontend

Buka terminal kedua dari folder root proyek:

```powershell
cd frontend
npm install
npm run dev
```

Buka alamat Vite, biasanya `http://localhost:5173/`. Vite meneruskan permintaan `/api` ke Express pada port 5000 melalui `vite.config.js`.

Alternatif perintah dari root:

```powershell
npm run dev:backend
npm run dev:frontend
```

Jalankan kedua perintah tersebut pada dua terminal berbeda.

## 3. Uji alur aplikasi

1. Buka `http://localhost:5173/`.
2. Kalkulator BMI dapat digunakan tanpa login.
3. Pilih **Buat Akun**, isi nama, email, tanggal lahir (opsional), jenis kelamin (opsional), tinggi, berat, password, konfirmasi password, dan persetujuan.
4. Setelah registrasi, akun dibuat di MongoDB dan satu catatan berat awal dibuat pada `weightLogs`.
5. Buka Dashboard. Catat beberapa penimbangan dengan **tanggal berbeda**.
6. Periksa grafik dan tabel riwayat.
7. Edit salah satu catatan; pastikan grafik berubah.
8. Hapus salah satu catatan; minimal satu catatan harus tersisa.
9. Tambahkan makanan, ubah target, aktifkan program, dan perbarui profil.
10. Logout, lalu login lagi. Data harus tetap tersedia.

## 4. CRUD utama untuk penilaian UTS

Entitas utama adalah **Riwayat Penimbangan (`WeightLog`)**.

| Operasi | HTTP | Endpoint | Keterangan |
|---|---|---|---|
| Create | POST | `/api/weight-logs` | Tambah catatan penimbangan |
| Read | GET | `/api/weight-logs` | Ambil riwayat milik akun aktif |
| Update | PUT | `/api/weight-logs/:id` | Ubah tanggal, berat, dan catatan |
| Delete | DELETE | `/api/weight-logs/:id` | Hapus catatan milik akun aktif |

Aturan: satu catatan per pengguna per tanggal (unique compound index `userId + date`). Data hanya dapat diakses oleh pemilik yang sedang login.

## 5. Daftar endpoint API

| Method | Endpoint | Login | Fungsi |
|---|---|---:|---|
| GET | `/api/health` | Tidak | Health check |
| GET | `/api/auth/csrf` | Tidak | Mengeluarkan token CSRF |
| GET | `/api/auth/session` | Tidak | Memeriksa sesi |
| POST | `/api/auth/register` | Tidak | Membuat akun dan berat awal |
| POST | `/api/auth/login` | Tidak | Login dan membuat sesi |
| POST | `/api/auth/logout` | Ya | Mengakhiri sesi |
| GET | `/api/users/me` | Ya | Membaca profil |
| PATCH | `/api/users/me` | Ya | Mengubah profil/target/target kalori |
| GET/POST | `/api/weight-logs` | Ya | Membaca/menambah penimbangan |
| PUT/DELETE | `/api/weight-logs/:id` | Ya | Mengubah/menghapus penimbangan |
| GET/POST | `/api/calorie-logs` | Ya | Membaca/menambah catatan makanan |
| DELETE | `/api/calorie-logs/:id` | Ya | Menghapus catatan makanan |
| GET | `/api/habits/today` | Ya | Membaca checklist harian |
| PUT | `/api/habits` | Ya | Mengubah status kebiasaan |
| GET | `/api/programs/current` | Ya | Membaca program aktif |
| POST | `/api/programs` | Ya | Memulai/mengganti program |

Permintaan mutasi (POST, PUT, PATCH, DELETE) memakai header CSRF yang diambil otomatis oleh `frontend/src/services/apiClient.js`.

## 6. Koleksi MongoDB

- `users`: profil dan password hash.
- `weightlogs`: riwayat penimbangan.
- `calorielogs`: makanan dan kalori.
- `habitlogs`: status checklist harian.
- `userprograms`: program diet/penggemuk.
- `sessions`: sesi login yang dikelola `connect-mongo`.

## 7. Struktur folder

```text
BMI-TRACKER-MERN/
├── frontend/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── services/
│       ├── styles/
│       └── utils/
├── backend/
│   └── src/
│       ├── config/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── utils/
│       └── server.js
├── docs/
├── README.md
└── .gitignore
```

## 8. Keamanan yang diterapkan

- Password disimpan dengan bcrypt hash (bukan plaintext).
- Session disimpan di MongoDB; cookie `HttpOnly`, `SameSite=Lax`, dan `Secure` saat production HTTPS.
- Session ID diperbarui setelah login/register.
- Endpoint data pengguna dilindungi middleware autentikasi.
- Query data menggunakan `userId` dari session server, bukan ID pengguna yang dikirim browser.
- Mutasi dilindungi CSRF token.
- Login/register dibatasi rate limiter.
- Validasi dijalankan di backend.

Sebelum deployment publik, atur HTTPS, secret kuat, MongoDB Atlas Network Access, backup, kebijakan privasi, dan uji konfigurasi cookie di domain produksi. Fitur lupa password melalui email belum aktif karena membutuhkan SMTP dan token verifikasi yang memiliki masa berlaku.

## 9. Pemeriksaan

Dari root proyek:

```powershell
npm run check:backend
npm run build
```

`npm run build` membutuhkan dependensi frontend yang sudah diinstal. Untuk uji integrasi nyata, MongoDB harus berjalan dan kedua server harus aktif.

## Catatan migrasi

- Tampilan login/register tetap mempertahankan struktur dari frontend React Tahap 1. Tombol lihat password mendapat aturan CSS khusus agar berada di dalam batas input.
- Penyimpanan browser `localStorage` tidak lagi digunakan untuk autentikasi/riwayat utama. Akun demo lama perlu dibuat ulang di backend.
- `weightLogs`, `calorieLogs`, `habits`, dan `programs` sekarang dibaca/ditulis melalui Express API.
- Kalkulator publik tetap dapat digunakan tanpa login. Hasil dapat disimpan ke dashboard setelah pengguna login.
- Klasifikasi BMI multi-usia dan fungsi WHO LMS tetap berada pada modul frontend `utils/bmi.js` dan dipakai oleh halaman kalkulator/dashboard.
