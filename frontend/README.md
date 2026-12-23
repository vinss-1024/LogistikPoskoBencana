# PoskoLogistik — Frontend React (hasil konversi Google Stitch)

Sistem pengelolaan stok, pengiriman, dan penerimaan bantuan posko. Project ini adalah konversi
seluruh export Google Stitch (27 layar: 14 desktop + 13 mobile) menjadi **satu** aplikasi
React.js (JSX) yang responsif. Backend/database belum ada; semua data memakai **data dummy**.

## Menjalankan di VS Code

Prasyarat: Node.js 18+ (disarankan 20/22) dan koneksi internet (font Inter/Reddit Sans dan ikon
Material Symbols dimuat dari Google Fonts, sama seperti export Stitch).

```bash
# 1. buka folder project di VS Code, lalu buka terminal (Ctrl + `)
npm install

# 2. jalankan development server
npm run dev
# buka http://localhost:5173

# build produksi (opsional)
npm run build && npm run preview
```

Login mengikuti desain (password bebas, wajib terisi):

| Username berisi            | Diarahkan ke             |
|----------------------------|--------------------------|
| `pengirim` atau `budi`     | `/pengirim/tugas`        |
| `koordinator` atau `siti`  | `/koordinator`           |
| selain itu (mis. `rina`)   | `/admin`                 |

## Rute

| Rute | Halaman | Peran |
|------|---------|-------|
| `/login` | Login | Semua |
| `/admin` | Dashboard | Admin |
| `/admin/pengiriman` | Daftar Pengiriman (filter kode/posko/status) | Admin |
| `/admin/pengiriman/buat` | Buat Pengiriman (+ popup Tambah Bahan, double confirm) | Admin |
| `/admin/pengiriman/:kode` | Detail Pengiriman (stepper status) | Admin |
| `/admin/posko` · `/admin/posko/:slug` | Daftar Posko · Detail/Form Posko | Admin |
| `/admin/bahan-stok` | Bahan & Stok | Admin |
| `/admin/log-aktivitas` | Log Aktivitas | Admin |
| `/admin/pengguna` | Manajemen Pengguna | Admin |
| `/pengirim/tugas` · `/pengirim/tugas/:kode` | Daftar Tugas · Detail Tugas | Pengirim |
| `/koordinator` | Pengiriman & Konfirmasi + Ajukan Kebutuhan | Koordinator |

Desktop dan mobile memakai rute yang sama. Layout dipilih oleh `ResponsivePage`
(breakpoint `lg` = 1024px): ≥ 1024px tampilan desktop (sidebar Admin), di bawahnya tampilan mobile
(topbar + drawer Admin). Pengirim dan Koordinator tidak memakai sidebar.

## Struktur

```
src/
  main.jsx, App.jsx
  routes/AppRoutes.jsx        # seluruh rute (React Router)
  layouts/                    # AdminLayout (sidebar), AdminMobileLayout (drawer), ResponsivePage, adminNav
  components/                 # StatusBadge, StatusStepper, DoubleConfirmModal, TambahBahanModal(+Mobile), ProofImage
  hooks/                      # useMediaQuery, useDoubleConfirm
  pages/
    auth/ admin/ pengirim/ koordinator/
      <Halaman>.jsx           # state + logika (hook) halaman
      views/<Halaman>Desktop.jsx, <Halaman>Mobile.jsx   # markup dari Stitch
  data/                       # data dummy: pengiriman, stok/bahan, posko, aset foto
  styles/index.css            # Tailwind + gaya ikon
tailwind.config.js            # token desain diambil apa adanya dari export Stitch
```

Styling memakai Tailwind CSS dengan konfigurasi token identik dengan export Stitch, sehingga
class pada markup tetap sama dan tampilan setia pada desain.

## Menghubungkan ke backend nanti

- Ganti isi `src/data/*.js` dengan pemanggilan API (nama field mengikuti ERD: `pengiriman`,
  `detail_pengiriman`, `stok_gudang`, `bukti_pengiriman`, dst.).
- Aksi yang saat ini hanya mengubah state lokal ada di: `BuatPengiriman.jsx`, `DetailPosko.jsx`,
  `DetailTugas.jsx`, `Koordinator.jsx` (callback `onConfirm` pada `dc.ask(...)`).
- Foto bukti memakai URL dari export Stitch (`src/data/assets.js`); ganti dengan `path_foto`.
