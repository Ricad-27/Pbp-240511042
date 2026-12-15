# Backend Express + MongoDB

## Setup

```powershell
npm install
Copy-Item .env.example .env
```

Atur `MONGODB_URI` dan `SESSION_SECRET` pada `.env`, lalu jalankan:

```powershell
npm run dev
```

API default berjalan di `http://localhost:5000`. `GET /api/health` digunakan untuk pemeriksaan awal.

## Modul

- `config/database.js`: koneksi Mongoose.
- `models/`: User, WeightLog, CalorieLog, HabitLog, UserProgram.
- `middleware/auth.js`: memastikan session login aktif.
- `middleware/csrf.js`: token CSRF.
- `routes/`: autentikasi, profil, penimbangan, kalori, kebiasaan, program.
- `server.js`: konfigurasi Express, session MongoDB, Helmet, rate limiter, dan penanganan error.

## Catatan

Backend memakai session cookie HTTP-only yang disimpan di MongoDB (`sessions`). Frontend harus memanggil API pada origin sama/proxy `/api`; konfigurasi Vite Tahap 1 sudah meneruskan `/api` ke port 5000. Jangan commit `.env` ke GitHub.
