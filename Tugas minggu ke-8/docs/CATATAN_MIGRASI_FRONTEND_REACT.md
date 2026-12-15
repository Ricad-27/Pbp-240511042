# Catatan Perubahan — Tahap 1: Migrasi Frontend ke React

## Sumber migrasi

Sumber utama adalah arsip `bmi.rar` yang dilampirkan pengguna. Arsip tersebut memuat `index.html`, stylesheet, JavaScript interaksi, serta API PHP/MySQL versi sebelumnya. Tahap ini mengonversi lapisan frontend; backend PHP/MySQL belum dikonversi pada tahap yang sama.

## Tujuan

Memindahkan tampilan dan alur utama BMI Tracker ke aplikasi React berbasis Vite dengan struktur komponen dan halaman yang terpisah. Identitas visual ungu-putih, responsivitas, dan akses publik untuk kalkulator BMI dipertahankan.

## Halaman dan komponen yang dibuat

### Layout bersama
- `Layout.jsx` — topbar, navigasi desktop/mobile, menu pengguna, skip link.
- `PageContainer`, `PageHeading`, `Field`, `StatCard`, `Modal`, `Toast` — komponen UI bersama.
- `ProtectedRoute.jsx` — melindungi halaman dashboard, program, dan profil dari akses tanpa login.
- `Charts.jsx` — grafik berat badan dan kalori menggunakan SVG/CSS.

### Halaman
- `Calculator.jsx` — kalkulator BMI publik tanpa login, validasi input, hasil, tabel referensi, dan alur prefill ke pendaftaran.
- `Auth.jsx` — login, register, dan halaman informasi lupa password.
- `Dashboard.jsx` — kartu statistik, grafik, riwayat penimbangan, quick log, target berat, tracking kalori, checklist kebiasaan, dan program rekomendasi.
- `Programs.jsx` — Program Diet dan Penggemuk 12 minggu, estimasi kalori, prinsip, tahapan, menu, jadwal, dan aktivasi program.
- `Profile.jsx` — pembaruan identitas, tanggal lahir, jenis kelamin, tinggi, berat, target, dan pratinjau BMI.

## Perubahan struktur

- Satu HTML besar dipisah menjadi komponen React dan halaman JSX.
- Navigasi hash lama dipindahkan ke React Router `HashRouter`, sehingga URL memiliki pola `#/kalkulator`, `#/dashboard`, `#/diet`, dan seterusnya.
- Perhitungan BMI, kategori dewasa, klasifikasi IMT/U usia 5–19 dengan tabel WHO LMS, estimasi kalori, dan format tanggal ditempatkan di `utils/bmi.js`.
- Data menu cepat dan checklist kebiasaan dipindahkan ke `utils/programData.js`.
- CSS sumber dari arsip dipertahankan sebagai `styles/legacy.css`, kemudian ditambah `styles/app.css` untuk kelas komponen React dan responsivitas.

## CRUD utama untuk rubrik UTS

Entitas utama adalah riwayat penimbangan:

| Operasi | Implementasi frontend |
|---|---|
| Create | Modal Catat Berat Badan / form cepat Dashboard |
| Read | Tabel riwayat dan grafik perkembangan |
| Update | Tombol Edit pada baris riwayat |
| Delete | Tombol Hapus dengan konfirmasi |

Aturan sementara: satu catatan per pengguna per tanggal; data tanggal sama harus diedit, bukan dibuat duplikat. Minimal satu catatan dijaga agar pengguna tetap memiliki data referensi awal.

## Mode penyimpanan Tahap 1

Agar frontend dapat dijalankan dan diuji sebelum backend selesai, `AppContext.jsx` menggunakan `demoStore.js` berbasis `localStorage`.

**Ini hanya mode demo/transisi, bukan autentikasi produksi.** Hash password sisi browser tidak dapat menggantikan validasi dan hashing di server. Pada Tahap 2, fungsi dalam `AppContext` akan diganti/dihubungkan dengan REST API Express dan MongoDB. Halaman React tetap memanggil abstraksi state/service, tidak menjalankan query database secara langsung.

`apiClient.js` disiapkan sebagai titik awal pemanggilan API pada tahap berikutnya, tetapi belum aktif dipakai oleh halaman.

## Fitur yang sengaja belum aktif / batasan

- Backend Express, MongoDB, Mongoose, dan autentikasi server belum dibuat.
- Lupa password email belum diaktifkan; sumber revisi sebelumnya juga menyatakan verifikasi email belum dikonfigurasi.
- Sinkronisasi data PHP/MySQL lama ke penyimpanan demo React belum dilakukan.
- Data demo berada per browser/perangkat dan tidak tersinkron antar pengguna.
- Verifikasi browser visual dan uji layar fisik perlu dilakukan setelah `npm install` dan `npm run dev` di komputer pengguna.

## Instalasi

```bash
cd frontend
npm install
npm run dev
```

Buka URL Vite yang muncul (default `http://localhost:5173/`). Untuk production build:

```bash
npm run build
```

## Validasi yang dilakukan saat pembuatan

- Pemeriksaan sintaks JSX/JavaScript dengan TypeScript transpile parser: tidak ditemukan diagnostic sintaks.
- Pemeriksaan struktur impor/berkas dilakukan secara statis.
- Build Vite belum dapat dijalankan di lingkungan pembuatan karena dependensi npm belum tersedia dan akses registry npm tidak berhasil. Jalankan perintah build di komputer pengembang setelah dependensi dipasang.
- Pengujian interaksi end-to-end dengan MongoDB belum relevan pada Tahap 1 karena backend belum dibangun.

## Pemetaan ke Tahap 2 — Backend MERN

Rencana koleksi MongoDB:
- `users`
- `weightlogs`
- `userprograms`
- `calorielogs`
- `habitlogs`

Kontrak route awal dicatat di `frontend/src/services/apiClient.js`. Tahap 2 akan membangun endpoint sesuai kebutuhan layar, menerapkan ownership check berdasarkan pengguna yang login, dan memindahkan autentikasi dari demo browser ke server.
