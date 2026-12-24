# Sistem Informasi Logistik Posko Bantuan Bencana Alam (PoskoLogistik)

Aplikasi web **full-stack** berbasis **React (Vite)**, **Node.js (Express)**, dan **PostgreSQL** untuk mengelola distribusi logistik bantuan bencana secara terstruktur—mulai dari pendataan stok gudang utama, pengajuan kebutuhan posko, pengiriman barang beserta bukti foto & koordinat GPS, hingga konfirmasi penerimaan dan pencatatan selisih secara transparan.

> **Final Project LAB Database Technology**

---

## Tautan Penting

| Sumber | Tautan |
| :--- | :--- |
| **Aplikasi Web (Live Demo)** | [https://logistik-posko-web.vercel.app](https://logistik-posko-web.vercel.app) |
| **Backend REST API** | [https://logistik-posko-api.vercel.app](https://logistik-posko-api.vercel.app) |
| **Health Check API & DB** | [https://logistik-posko-api.vercel.app/api/health](https://logistik-posko-api.vercel.app/api/health) |
| **Prototype UI (Figma)** | [Figma Prototype PoskoLogistik](https://www.figma.com/design/a9PzEGrLXkRVP95SVyK6V3/Prototype-Sistem-Posko-Bencana) |
| **Video Demo** | `[Isi tautan YouTube / Google Drive video demo di sini]` |

---

## Akun Dummy / Demo (Akses Web Live & Lokal)

Untuk mencoba langsung aplikasi web pada tautan **[https://logistik-posko-web.vercel.app](https://logistik-posko-web.vercel.app)** maupun saat dijalankan secara lokal, silakan login menggunakan akun dummy berikut.

**Ringkasan Akun Dummy:**
1. **Admin:** `admin@logistik.id`
2. **Pengirim:** `pengirim1@logistik.id`, `pengirim2@logistik.id`
3. **Koordinator:** `koordinator1@logistik.id`, `koordinator2@logistik.id`

> **Semua password:** `password123`

| No | Role | Email | Password | Hak Akses Utama |
| :-: | :--- | :--- | :--- | :--- |
| 1 | **Admin Gudang** | `admin@logistik.id` | `password123` | Dashboard, CRUD Posko/User/Kategori/Bahan/Stok, Buat & Pantau Pengiriman, Log Aktivitas |
| 2 | **Pengirim 1** | `pengirim1@logistik.id` | `password123` | Lihat Daftar Tugas, Mulai Perjalanan, Unggah Foto Bukti + GPS, Tandai Terkirim |
| 3 | **Pengirim 2** | `pengirim2@logistik.id` | `password123` | Lihat Daftar Tugas, Mulai Perjalanan, Unggah Foto Bukti + GPS, Tandai Terkirim |
| 4 | **Koordinator Posko 1** | `koordinator1@logistik.id` | `password123` | Ajukan Kebutuhan Posko, Pantau Pengiriman Masuk, Konfirmasi Penerimaan & Catat Selisih |
| 5 | **Koordinator Posko 2** | `koordinator2@logistik.id` | `password123` | Ajukan Kebutuhan Posko, Pantau Pengiriman Masuk, Konfirmasi Penerimaan & Catat Selisih |

---


## Tech Stack & Arsitektur

- **Frontend:** React 18, Vite, React Router, Tailwind CSS (responsif Desktop & Mobile)
- **Backend:** Node.js, Express.js, JWT Authentication (`jsonwebtoken`), `bcryptjs`, Multer
- **Database:** PostgreSQL (14 tabel relasional, transaksi `BEGIN`/`COMMIT`/`ROLLBACK`, *views*, *stored procedures*, & validasi integritas) — di-host di **Neon PostgreSQL**
- **Media Storage:** **Vercel Blob** (production) & local disk `backend/uploads/` (development)
- **Deployment:** **Vercel** (Frontend SPA & Backend Serverless Function)

---

## Fitur Utama (Role-Based Access Control & CRUD)

Aplikasi menerapkan autentikasi JWT dengan 3 peran pengguna:

1. **Admin Gudang (`admin`)**
   - **Dashboard Monitoring:** Ringkasan total posko aktif, stok kritis, pengiriman berjalan, permintaan menunggu, dan daftar selisih penerimaan.
   - **CRUD Master Data:** Manajemen Posko Bantuan, Pengguna/Akun, Kategori Bantuan, dan Bahan Bantuan.
   - **Manajemen Stok Gudang:** Penambahan/pembaruan stok gudang dan pengurangan stok otomatis saat pengiriman dibuat (validasi anti-stok negatif).
   - **Manajemen Permintaan & Pengiriman:** Meninjau permintaan dari koordinator posko, membuat pengiriman baru, menugaskan pengirim, dan melacak status hingga selesai.
   - **Log Aktivitas:** Audit trail otomatis setiap aksi penting di sistem.

2. **Pengirim / Kurir (`pengirim`)**
   - Melihat daftar tugas pengiriman yang ditugaskan.
   - Memperbarui status pengiriman ke **Dalam Perjalanan** (`Mulai Perjalanan`).
   - Mengunggah **1–5 foto bukti serah terima** (tersimpan di Vercel Blob) beserta **koordinat GPS** dan keterangan.
   - Menandai pengiriman sebagai **Terkirim** (wajib memiliki minimal 1 foto bukti).

3. **Koordinator Posko (`koordinator`)**
   - Mengajukan **Permintaan Kebutuhan Posko** (multi-item bahan) dan memantau statusnya.
   - Melihat daftar pengiriman yang masuk ke poskonya beserta preview foto bukti pengiriman.
   - Melakukan **Konfirmasi Penerimaan** per item barang (otomatis mendeteksi status `dikonfirmasi` jika jumlah cocok atau `ada_selisih` jika terdapat kekurangan/selisih disertai catatan).

---

## Desain Basis Data (ERD & 14 Tabel SQL)

Basis data dirancang dalam bentuk ternormalisasi (BCNF) dengan **14 tabel relasional**. Skrip SQL lengkap tersedia pada folder [`sql/`](./sql/) (`01_schema.sql`, `02_seed.sql`, `03_views.sql`, `04_procedures.sql`, `05_demo.sql`) serta [`dbLogistikPosko.sql`](./dbLogistikPosko.sql).

### Entity-Relationship Diagram (ERD)

![ERD Logistik Posko Bantuan](./ERD%20LogistikPosko.png)

### Daftar 14 Tabel Utama

| No | Nama Tabel | Fungsi |
| :-: | :--- | :--- |
| 1 | `roles` | Menyimpan peran pengguna (`admin`, `pengirim`, `koordinator`) |
| 2 | `users` | Data akun pengguna, password ter-hash, dan relasi ke `roles` |
| 3 | `posko` | Data posko pengungsian/bantuan beserta alamat, kapasitas, dan koordinator |
| 4 | `kategori_bantuan` | Pengelompokan jenis logistik (Pangan, Medis, Sandang, dll.) |
| 5 | `bahan_bantuan` | Katalog master barang logistik beserta satuan |
| 6 | `stok_gudang` | Jumlah ketersediaan aktual tiap bahan di gudang utama |
| 7 | `permintaan_posko` | Header pengajuan kebutuhan logistik dari posko |
| 8 | `detail_permintaan` | Rincian item bahan dan jumlah yang diminta pada setiap permintaan |
| 9 | `pengiriman` | Header transaksi distribusi barang dari gudang ke posko |
| 10 | `detail_pengiriman` | Rincian item bahan dan jumlah yang dikirim |
| 11 | `bukti_pengiriman` | Dokumentasi foto bukti pengiriman (URL Vercel Blob/lokal), GPS, dan keterangan |
| 12 | `konfirmasi_penerimaan` | Header berita acara penerimaan barang oleh koordinator posko |
| 13 | `detail_konfirmasi` | Rincian jumlah diterima per item dan catatan selisih |
| 14 | `log_aktivitas` | Pencatatan riwayat aktivitas pengguna untuk audit sistem |

---

## Struktur Direktori Proyek

```text
LogistikPoskoBencana/
├── backend/
│   ├── api/                 # Entrypoint Serverless Function untuk Vercel
│   ├── database/            # Skema SQL (dbLogistikPosko.sql) & script seed (seed.js)
│   ├── postman/             # Koleksi pengujian REST API Postman
│   ├── src/
│   │   ├── config/          # Konfigurasi koneksi PostgreSQL (lokal & Neon SSL)
│   │   ├── controllers/     # Logika bisnis & query SQL
│   │   ├── middlewares/     # Auth JWT, RBAC role check, upload Multer
│   │   ├── routes/          # Definisi endpoint REST API
│   │   ├── app.js           # Inisialisasi Express & CORS
│   │   └── server.js        # Server HTTP lokal
│   ├── uploads/             # Folder penyimpanan foto lokal (development)
│   ├── .env.example         # Template environment variables backend
│   └── vercel.json          # Konfigurasi routing backend di Vercel
├── frontend/
│   ├── src/
│   │   ├── components/      # Komponen UI reusable
│   │   ├── context/         # AuthContext (session & token management)
│   │   ├── layouts/         # Layout per role (Admin, Pengirim, Koordinator)
│   │   ├── pages/           # Halaman fitur (Desktop & Mobile views)
│   │   ├── routes/          # Protected routes berbasis role
│   │   └── services/        # Klien HTTP (Fetch API ke backend)
│   ├── .env.example         # Template environment variables frontend
│   └── vercel.json          # Konfigurasi SPA rewrite di Vercel
├── sql/                     # 01_schema.sql, 02_seed.sql, 03_views.sql, 04_procedures.sql, 05_demo.sql
├── dbLogistikPosko.sql      # Skrip DDL skema database PostgreSQL
├── ERD LogistikPosko.png    # Gambar diagram ERD
└── README.md                # Dokumentasi proyek
```

---

## Panduan Menjalankan Proyek di Lokal (How to Run)

### Prasyarat
Pastikan perangkat sudah terpasang:
- **Node.js** versi `18.x` atau lebih baru (`node -v`)
- **npm** (`npm -v`)
- **PostgreSQL** versi `14+` (beserta `psql` atau pgAdmin)
- **Git**

---

### 1. Clone Repository

```bash
git clone [https://github.com/vinss-1024/LogistikPoskoBencana.git](https://github.com/vinss-1024/LogistikPoskoBencana.git)
cd LogistikPoskoBencana
```

---

### 2. Setup Database PostgreSQL

1. Buat database baru di PostgreSQL (melalui **pgAdmin** atau terminal `psql`), misalnya dengan nama `logistik_posko`:
   ```sql
   CREATE DATABASE logistik_posko;
   ```
2. Jalankan file skema SQL **`dbLogistikPosko.sql`** (atau `backend/database/dbLogistikPosko.sql`) ke dalam database `logistik_posko`:
   ```bash
   psql -U postgres -d logistik_posko -f dbLogistikPosko.sql
   ```
   *(Atau buka file `dbLogistikPosko.sql` melalui Query Tool di pgAdmin lalu jalankan.)*

---

### 3. Setup & Jalankan Backend

1. Masuk ke folder `backend` dan install seluruh dependensi:
   ```bash
   cd backend
   npm install
   ```
2. Salin file contoh `.env.example` menjadi `.env`:
   ```bash
   cp .env.example .env
   ```
   *(Di PowerShell Windows: `Copy-Item .env.example .env`)*
3. Sesuaikan isi `backend/.env` dengan kredensial PostgreSQL lokal Anda:
   ```env
   PORT=5000
   DB_HOST=localhost
   DB_PORT=5432
   DB_USER=postgres
   DB_PASSWORD=password_postgres_anda
   DB_NAME=logistik_posko
   JWT_SECRET=rahasia_jwt_logistik_posko_lokal
   JWT_EXPIRES_IN=1d
   FRONTEND_URL=http://localhost:5173
   ```
4. Jalankan script **seed** untuk mengisi data awal (roles, akun dummy, posko, kategori, bahan, dan stok awal):
   ```bash
   npm run seed
   ```
5. Jalankan server backend:
   ```bash
   npm run dev
   ```
   Backend akan aktif di `http://localhost:5000`. Verifikasi koneksi database dengan membuka `http://localhost:5000/api/health` di browser.

---

### 4. Setup & Jalankan Frontend

Buka **terminal baru** (biarkan terminal backend tetap menyala):

1. Masuk ke folder `frontend` dan install dependensi:
   ```bash
   cd frontend
   npm install
   ```
2. Salin `.env.example` menjadi `.env`:
   ```bash
   cp .env.example .env
   ```
   *(Di PowerShell Windows: `Copy-Item .env.example .env`)*
3. Pastikan isi `frontend/.env` mengarah ke backend lokal:
   ```env
   VITE_API_URL=http://localhost:5000/api
   VITE_BACKEND_URL=http://localhost:5000
   ```
4. Jalankan server pengembangan Vite:
   ```bash
   npm run dev
   ```
5. Buka browser dan akses **`http://localhost:5173`**, lalu login menggunakan salah satu **Akun Dummy** di bagian atas.

---

## Ringkasan Endpoint REST API

| Modul | Method & Endpoint | Akses Role | Deskripsi |
| :--- | :--- | :--- | :--- |
| **Health** | `GET /api/health` | Publik | Cek status server & koneksi database |
| **Auth** | `POST /api/auth/login`, `GET /api/auth/me` | Publik / Auth | Login JWT & profil pengguna aktif |
| **Dashboard** | `GET /api/dashboard` | Admin | Statistik ringkas & daftar selisih |
| **Users** | `GET/POST/PUT/DELETE /api/users` | Admin | Manajemen akun pengguna |
| **Posko** | `GET/POST/PUT/DELETE /api/posko` | Admin / Auth | Manajemen data posko bantuan |
| **Kategori & Bahan** | `GET/POST/PUT/DELETE /api/kategori`, `/api/bahan` | Admin / Auth | Manajemen katalog logistik |
| **Stok Gudang** | `GET /api/stok`, `POST /api/stok`, `PUT /api/stok/:id` | Admin / Auth | Pengelolaan & restock gudang |
| **Permintaan** | `GET/POST /api/permintaan`, `PATCH /api/permintaan/:id/status` | Koordinator / Admin | Pengajuan & persetujuan kebutuhan posko |
| **Pengiriman** | `GET/POST /api/pengiriman`, `PATCH /api/pengiriman/:id/status` | Admin / Pengirim / Koordinator | Pembuatan & pembaruan status pengiriman |
| **Bukti Foto** | `POST /api/pengiriman/:id/bukti` | Pengirim | Upload 1–5 foto bukti + koordinat GPS |
| **Konfirmasi** | `POST /api/pengiriman/:id/konfirmasi` | Koordinator | Konfirmasi penerimaan & catat selisih |
| **Log Aktivitas** | `GET /api/logs` | Admin | Riwayat audit trail aktivitas sistem |
