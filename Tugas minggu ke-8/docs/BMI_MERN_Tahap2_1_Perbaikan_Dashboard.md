# BMI Tracker MERN — Tahap 2.1: Perbaikan Tampilan Dashboard

## Latar belakang
Pada pengujian lokal, nilai di kartu **Rentang Berat Ideal** terlihat seperti tercoret/bertumpuk. Penyebabnya adalah nilai rentang (`50.4–68.1`) menggunakan kelas angka umum `.num` yang diberi `letter-spacing` negatif untuk memperapat angka tunggal. Efek tersebut membuat tanda pisah en dash terlalu dekat dengan digit di sekitarnya.

## Perubahan
1. `StatCard` menerima properti opsional `valueClassName` agar variasi tipografi nilai dapat diatur per kartu tanpa mengubah kartu lain.
2. Kartu **Target Berat** memakai tracking yang lebih ringan dan angka tabular.
3. Kartu **Rentang Berat Ideal** kini memakai spasi di sekitar tanda pisah, `letter-spacing: 0`, kerning normal, angka tabular, dan ukuran font responsif.
4. Satuan `kg` dijaga agar tidak menyusut atau terpisah ke baris berikutnya.
5. Tidak ada perubahan pada nilai target, rumus BMI, data MongoDB, endpoint API, atau perilaku CRUD.

## File yang diubah
- `frontend/src/components/Layout.jsx`
- `frontend/src/pages/Dashboard.jsx`
- `frontend/src/styles/app.css`

## Pengujian setelah update
1. Jalankan frontend dengan `npm run dev`.
2. Buka Dashboard pada desktop dan layar mobile.
3. Pastikan kartu Target Berat menampilkan angka dengan bentuk normal.
4. Pastikan Rentang Berat Ideal tampil seperti `50.4 – 68.1 kg`, tanpa tanda pisah menabrak angka.
5. Pastikan satuan kg tetap terlihat dan tidak terpotong.
6. Pastikan kartu BMI dan Berat Saat Ini tidak berubah.

## Catatan
Perubahan ini hanya menyentuh presentasi nilai statistik. Data yang ditampilkan tetap berasal dari profil pengguna dan perhitungan rentang BMI yang sudah ada.
