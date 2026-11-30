# Praktikum 5 — To-Do List React (LKP 3B)

Konversi To-Do List ke React: komponen, props, `useState`, dan
`useEffect` + `localStorage` (data bertahan setelah refresh).

## Menjalankan

```bash
npm install
npm run dev
```

Buka http://localhost:5173

## Struktur Komponen

```
src/
├── main.jsx
├── App.jsx                  # state todos + fungsi tambah/hapus/toggle
├── App.css
└── components/
    ├── TodoForm.jsx         # input + tombol Tambah
    ├── TodoList.jsx         # daftar / pesan "Belum ada tugas"
    ├── TodoItem.jsx         # satu baris tugas (checkbox, teks, Hapus)
    └── TodoStats.jsx        # jumlah tugas belum selesai
```

## Aliran Data

- **State** `todos` disimpan di `App` (`useState`).
- **Props ke bawah:** `App` → `TodoForm` (`onTambah`), `TodoStats` (`todos`),
  `TodoList` (`todos`, `onHapus`, `onToggle`) → `TodoItem`.
- **Event ke atas:** komponen anak memanggil fungsi dari props, lalu `App`
  memperbarui state.
- **State lokal** `teks` (isi input) ada di `TodoForm`.
- **Persistensi:** `useEffect` menyimpan `todos` ke `localStorage` setiap
  berubah; data awal dibaca dari `localStorage` saat komponen pertama dibuat.

## Skenario Uji

1. Tambah beberapa tugas.
2. Centang tugas → teks tercoret, jumlah "belum selesai" berkurang.
3. Hapus tugas.
4. **Refresh halaman** → data tetap ada.
5. Hapus semua → muncul "Belum ada tugas."

## Screenshot

Simpan di folder `screenshots/` (tambah tugas, tugas tercentang, setelah refresh).
