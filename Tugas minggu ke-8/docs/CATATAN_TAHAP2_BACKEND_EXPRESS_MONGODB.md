# Tahap 2 — Backend Express.js + MongoDB

## Tujuan
Mengganti penyimpanan demo browser pada Tahap 1 dengan REST API Express dan MongoDB, serta menghubungkan semua halaman React ke backend.

## Perubahan

1. Menambahkan Express 5 dan koneksi MongoDB melalui Mongoose.
2. Membuat model `User`, `WeightLog`, `CalorieLog`, `HabitLog`, dan `UserProgram`.
3. Membuat autentikasi register/login/logout dengan bcrypt dan session cookie HTTP-only.
4. Menyimpan session pada MongoDB menggunakan `connect-mongo`.
5. Menambahkan token CSRF untuk request mutasi.
6. Membuat CRUD penuh riwayat penimbangan.
7. Menghubungkan profil, target berat, target kalori, makanan, kebiasaan, dan program ke API.
8. Menghapus penggunaan `localStorage` sebagai sumber autentikasi dan data utama.
9. Memperbaiki tombol lihat/sembunyikan password agar diposisikan absolut di tengah sisi kanan input, tanpa margin negatif dari `.icon-btn` generik.

## API CRUD utama

| Operasi | Endpoint | Model |
|---|---|---|
| Create | `POST /api/weight-logs` | WeightLog |
| Read | `GET /api/weight-logs` | WeightLog |
| Update | `PUT /api/weight-logs/:id` | WeightLog |
| Delete | `DELETE /api/weight-logs/:id` | WeightLog |

Setiap query WeightLog membatasi `userId` berdasarkan session backend. Unique compound index mencegah dua catatan untuk pengguna yang sama pada tanggal yang sama.

## Koleksi

`users`, `weightlogs`, `calorielogs`, `habitlogs`, `userprograms`, `sessions`.

## Menjalankan secara lokal

Terminal 1:

```powershell
cd backend
npm install
Copy-Item .env.example .env
# isi SESSION_SECRET dan pastikan MongoDB berjalan
npm run dev
```

Terminal 2:

```powershell
cd frontend
npm install
npm run dev
```

Buka `http://localhost:5173/`.

## Verifikasi yang perlu dilakukan

- `GET http://localhost:5000/api/health` mengembalikan `ok: true`.
- Registrasi membuat satu dokumen User dan satu WeightLog awal.
- Login membuat session cookie; refresh halaman tetap mempertahankan login.
- CRUD WeightLog bekerja dan memperbarui grafik/tabel.
- User kedua tidak dapat membaca/mengubah/menghapus catatan user pertama.
- Kalori, checklist kebiasaan, target, profil, dan program tersimpan setelah logout/login.
- Tombol password berada di dalam batas kolom input pada Login dan Register.

## Batasan

- Email reset password belum diimplementasikan karena memerlukan SMTP dan token reset aman.
- Migrasi akun/data dari localStorage demo Tahap 1 belum dibuat. Buat akun baru untuk pengujian backend.
- Build/integrasi runtime memerlukan `npm install`, MongoDB aktif, dan pengujian di perangkat pengguna. Kode di paket telah disiapkan untuk dijalankan secara lokal, tetapi koneksi ke MongoDB pengguna belum dapat diuji tanpa konfigurasi lokal tersebut.
