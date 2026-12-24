INSERT INTO roles (nama_role) VALUES
('admin'),
('koordinator'),
('pengirim');

INSERT INTO users (id_role, nama, email, password_hash, no_hp, status_aktif, created_at) VALUES
(1, 'Rina Kartika',    'rina.admin@poskologistik.id', '$2b$10$Qe1rVPlaceholderHashAdmin000000000000000000000000000001', '081234560001', TRUE, '2026-11-28 08:00:00'),
(2, 'Budi Santoso',    'budi.koor@poskologistik.id',  '$2b$10$Qe1rVPlaceholderHashKoor0000000000000000000000000000002', '081234560002', TRUE, '2026-11-28 08:10:00'),
(2, 'Siti Aminah',     'siti.koor@poskologistik.id',  '$2b$10$Qe1rVPlaceholderHashKoor0000000000000000000000000000003', '081234560003', TRUE, '2026-11-28 08:15:00'),
(2, 'Agus Prasetyo',   'agus.koor@poskologistik.id',  '$2b$10$Qe1rVPlaceholderHashKoor0000000000000000000000000000004', '081234560004', TRUE, '2026-11-28 08:20:00'),
(3, 'Dedi Kurniawan',  'dedi.kirim@poskologistik.id', '$2b$10$Qe1rVPlaceholderHashKirim000000000000000000000000000005', '081234560005', TRUE, '2026-11-28 08:30:00'),
(3, 'Joko Susilo',     'joko.kirim@poskologistik.id', '$2b$10$Qe1rVPlaceholderHashKirim000000000000000000000000000006', '081234560006', TRUE, '2026-11-28 08:35:00');

INSERT INTO posko (nama_posko, alamat, desa_kecamatan, latitude, longitude, jumlah_pengungsi, id_koordinator, status_posko, created_at) VALUES
('Posko Balai Desa Sitiarjo', 'Jl. Raya Sitiarjo No. 1', 'Sitiarjo, Sumbermanjing Wetan', -8.408120, 112.682450, 120, 2, 'aktif', '2026-11-29 07:00:00'),
('Posko Masjid Al-Ikhlas',    'Jl. Ampelgading No. 17',  'Tamanasri, Ampelgading',        -8.257310, 112.886940,  85, 3, 'aktif', '2026-11-29 07:30:00'),
('Posko SDN Tirtoyudo 1',     'Jl. Pendidikan No. 5',    'Tirtoyudo, Tirtoyudo',          -8.284560, 112.818730,  60, 4, 'aktif', '2026-11-29 08:00:00');

INSERT INTO kategori_bantuan (nama_kategori) VALUES
('Sembako'),
('Air & Minuman'),
('Kesehatan'),
('Sandang & Perlengkapan Tidur');

INSERT INTO bahan_bantuan (id_kategori, nama_bahan, satuan, keterangan) VALUES
(1, 'Beras',              'kg',     'Beras medium'),
(1, 'Mie Instan',         'dus',    '1 dus = 40 bungkus'),
(1, 'Minyak Goreng',      'liter',  NULL),
(2, 'Air Mineral 600 ml', 'dus',    '1 dus = 24 botol'),
(3, 'Paket P3K',          'paket',  'Obat-obatan dasar & perban'),
(3, 'Masker',             'box',    '1 box = 50 pcs'),
(4, 'Selimut',            'lembar', NULL),
(4, 'Tikar',              'lembar', NULL);

INSERT INTO stok_gudang (id_bahan, jumlah_tersedia, lokasi_gudang, updated_at) VALUES
(1, 1000, 'Gudang BPBD Kab. Malang', '2026-12-02 08:00:00'),
(2,  200, 'Gudang BPBD Kab. Malang', '2026-12-02 08:00:00'),
(3,  150, 'Gudang BPBD Kab. Malang', '2026-12-02 08:00:00'),
(4,  300, 'Gudang BPBD Kab. Malang', '2026-12-02 08:00:00'),
(5,   40, 'Gudang BPBD Kab. Malang', '2026-12-02 08:00:00'),
(6,   60, 'Gudang BPBD Kab. Malang', '2026-12-02 08:00:00'),
(7,    0, 'Gudang BPBD Kab. Malang', '2026-12-02 08:00:00'),
(8,   80, 'Gudang BPBD Kab. Malang', '2026-12-02 08:00:00');

INSERT INTO permintaan_posko (id_posko, id_user, tanggal_permintaan, status, catatan) VALUES
(1, 2, '2026-12-01', 'terpenuhi', 'Kebutuhan pokok minggu pertama'),
(2, 3, '2026-12-02', 'diproses',  'Banyak pengungsi lansia dan balita'),
(3, 4, '2026-12-03', 'menunggu',  'Pengungsi bertambah setelah longsor susulan');

INSERT INTO detail_permintaan (id_permintaan, id_bahan, jumlah_diminta) VALUES
(1, 1, 200), (1, 2, 30), (1, 4, 50),
(2, 1, 150), (2, 5, 10), (2, 6, 20),
(3, 1, 100), (3, 3, 30), (3, 8, 25);

INSERT INTO pengiriman (id_posko, id_admin, id_pengirim, id_permintaan, tanggal_dibuat, waktu_berangkat, waktu_tiba, status, catatan) VALUES
(1, 1, 5, 1, '2026-12-01 09:00:00', '2026-12-01 10:00:00', '2026-12-01 13:30:00', 'ada_selisih',      'Jalur via Turen'),
(2, 1, 6, 2, '2026-12-02 08:00:00', '2026-12-02 09:15:00', NULL,                  'dalam_perjalanan', 'Jalur via Dampit');

INSERT INTO detail_pengiriman (id_pengiriman, id_bahan, jumlah_dikirim) VALUES
(1, 1, 200), (1, 2, 30), (1, 4, 50),
(2, 1, 150), (2, 5, 10), (2, 6, 20);

INSERT INTO bukti_pengiriman (id_pengiriman, path_foto, waktu_upload, latitude, longitude, keterangan) VALUES
(1, 'uploads/bukti/pgr1_tiba.jpg', '2026-12-01 13:35:00', -8.408100, 112.682400, 'Barang diturunkan di balai desa');

INSERT INTO konfirmasi_penerimaan (id_pengiriman, id_koordinator, waktu_konfirmasi, status_konfirmasi, catatan) VALUES
(1, 2, '2026-12-01 14:00:00', 'ada_selisih', 'Dua dus air mineral rusak di perjalanan');

INSERT INTO detail_konfirmasi (id_konfirmasi, id_detail_pengiriman, jumlah_diterima, catatan_selisih) VALUES
(1, 1, 200, NULL),
(1, 2,  30, NULL),
(1, 3,  48, 'Selisih 2 dus: kemasan bocor');

INSERT INTO log_aktivitas (id_user, aksi, nama_tabel, id_record, keterangan, waktu) VALUES
(2, 'INSERT', 'permintaan_posko',      1, 'Koordinator mengajukan permintaan',                '2026-12-01 07:45:00'),
(1, 'INSERT', 'pengiriman',            1, 'Admin membuat pengiriman dari permintaan 1',       '2026-12-01 09:00:00'),
(5, 'UPDATE', 'pengiriman',            1, 'Status menjadi terkirim + upload bukti',           '2026-12-01 13:35:00'),
(2, 'INSERT', 'konfirmasi_penerimaan', 1, 'Konfirmasi penerimaan: ada_selisih',               '2026-12-01 14:00:00'),
(3, 'INSERT', 'permintaan_posko',      2, 'Koordinator mengajukan permintaan',                '2026-12-02 07:30:00'),
(1, 'INSERT', 'pengiriman',            2, 'Admin membuat pengiriman dari permintaan 2',       '2026-12-02 08:00:00'),
(4, 'INSERT', 'permintaan_posko',      3, 'Koordinator mengajukan permintaan',                '2026-12-03 06:50:00');