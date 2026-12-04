# Pertemuan 6 — Praktikum 5, 6, 7
Mata Kuliah: Pemrograman Berbasis Platform

| Praktikum | Topik | Kode di modul | Folder |
| :-- | :-- | :-- | :-- |
| 5 | To-Do List React | LKP 3B | `praktikum-5/` |
| 6 | REST API Express (in-memory) | LKP 4A | `praktikum-6/` |
| 7 | Express + MongoDB Atlas | LKP 4B | `praktikum-7/` |

> **Mulai dari** `00-PANDUAN-SETUP.md` (Node.js, Postman, MongoDB Atlas).

## Struktur

```
pertemuan-6/
├── 00-PANDUAN-SETUP.md
├── README.md
├── .gitignore
├── praktikum-5/   (React + Vite)
├── praktikum-6/   (Express)
└── praktikum-7/   (Express + MongoDB)
```

## Cara menjalankan (ringkas)

```bash
# Praktikum 5
cd praktikum-5 && npm install && npm run dev      # http://localhost:5173

# Praktikum 6
cd praktikum-6 && npm install && npm run dev      # http://localhost:3000

# Praktikum 7 (butuh .env, lihat README-nya)
cd praktikum-7 && npm install && npm run dev      # http://localhost:3000
```

Praktikum 6 dan 7 sama-sama memakai port 3000, jadi **jalankan salah satu saja
pada satu waktu** (hentikan dengan `Ctrl + C`).

## Checklist Luaran

### Praktikum 5
- [ ] Project React berfungsi (minimal 4 komponen)
- [ ] Screenshot (tambah, centang, setelah refresh)

### Praktikum 6
- [ ] 5 screenshot Postman (GET all, GET id, POST, PUT, DELETE)
- [ ] README dokumentasi endpoint (sudah tersedia)

### Praktikum 7
- [ ] `.env` dibuat sendiri dan **tidak** ikut ter-commit
- [ ] 5 screenshot Postman + 1 screenshot MongoDB Atlas
- [ ] README (sudah tersedia)

## Commit ke GitHub (dijalankan dari root repository Anda)

Sebelum `git add`, pastikan `git status` **tidak** menampilkan `.env` atau `node_modules`.

```bash
git add pertemuan-6/praktikum-5
git commit -m "Praktikum 5 (LKP 3B): To-Do List React dengan komponen & hooks"

git add pertemuan-6/praktikum-6
git commit -m "Praktikum 6 (LKP 4A): REST API Express dengan CRUD in-memory"

git add pertemuan-6/praktikum-7
git commit -m "Praktikum 7 (LKP 4B): Integrasi Express dengan MongoDB Atlas"

git push
```

Kalau seluruh folder `pertemuan-6` sekaligus (termasuk screenshot dan panduan):

```bash
git add pertemuan-6
git commit -m "Pertemuan 6: Praktikum 5, 6, 7"
git push
```
