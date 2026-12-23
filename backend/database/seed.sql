-- ============================================================
-- SEED DATA AWAL: LOGISTIK POSKO BANTUAN BENCANA ALAM
-- Password semua akun dummy di bawah adalah: password123
-- (Hash bcrypt 10 rounds sudah tervalidasi oleh library bcrypt)
-- Aman dijalankan ulang (tidak error jika data sudah ada)
-- ============================================================

-- 1. ROLES (wajib huruf kecil sesuai kesepakatan)
INSERT INTO roles (nama_role) VALUES
    ('admin'),
    ('pengirim'),
    ('koordinator')
ON CONFLICT (nama_role) DO NOTHING;

-- 2. USERS DUMMY (password semua akun: password123)
INSERT INTO users (id_role, nama, email, password_hash, no_hp, status_aktif)
SELECT r.id_role, v.nama, v.email, v.password_hash, v.no_hp, TRUE
FROM (
    VALUES
        ('admin',       'Admin Utama',    'admin@logistik.id',        '$2b$10$6MGLcivzr58qddWxFGaYK.KXzVy03Vcy.Kz7WymymQ9lRVyJ4yNXO', '081200000001'),
        ('pengirim',    'Budi Santoso',   'pengirim1@logistik.id',    '$2b$10$6MGLcivzr58qddWxFGaYK.KXzVy03Vcy.Kz7WymymQ9lRVyJ4yNXO', '081200000002'),
        ('pengirim',    'Andi Pratama',   'pengirim2@logistik.id',    '$2b$10$6MGLcivzr58qddWxFGaYK.KXzVy03Vcy.Kz7WymymQ9lRVyJ4yNXO', '081200000003'),
        ('koordinator', 'Siti Aminah',    'koordinator1@logistik.id', '$2b$10$6MGLcivzr58qddWxFGaYK.KXzVy03Vcy.Kz7WymymQ9lRVyJ4yNXO', '081200000004'),
        ('koordinator', 'Rahmat Hidayat', 'koordinator2@logistik.id', '$2b$10$6MGLcivzr58qddWxFGaYK.KXzVy03Vcy.Kz7WymymQ9lRVyJ4yNXO', '081200000005')
) AS v(nama_role, nama, email, password_hash, no_hp)
JOIN roles r ON r.nama_role = v.nama_role
ON CONFLICT (email) DO NOTHING;

-- 3. POSKO AKTIF (1 koordinator = 1 posko aktif)
INSERT INTO posko (nama_posko, alamat, desa_kecamatan, latitude, longitude, jumlah_pengungsi, id_koordinator, status_posko)
SELECT
    v.nama_posko, v.alamat, v.desa_kecamatan, v.latitude, v.longitude, v.jumlah_pengungsi, u.id_user, 'aktif'
FROM (
    VALUES
        ('Posko Balai Desa Sukamaju', 'Jl. Raya Sukamaju No. 10', 'Sukamaju / Cugenang', -6.816500, 107.112300, 120, 'koordinator1@logistik.id'),
        ('Posko SDN 01 Cibodas',      'Jl. Raya Cibodas No. 12',  'Cibodas / Pacet',     -6.732023, 107.002145,  85, 'koordinator2@logistik.id')
) AS v(nama_posko, alamat, desa_kecamatan, latitude, longitude, jumlah_pengungsi, email_koordinator)
JOIN users u ON u.email = v.email_koordinator
WHERE NOT EXISTS (
    SELECT 1 FROM posko p WHERE p.id_koordinator = u.id_user AND p.status_posko = 'aktif'
);

-- 4. KATEGORI BANTUAN
INSERT INTO kategori_bantuan (nama_kategori) VALUES
    ('Pangan'),
    ('Air & Sanitasi'),
    ('Kesehatan & Obat')
ON CONFLICT (nama_kategori) DO NOTHING;

-- 5. BAHAN BANTUAN
INSERT INTO bahan_bantuan (id_kategori, nama_bahan, satuan, keterangan)
SELECT k.id_kategori, v.nama_bahan, v.satuan, v.keterangan
FROM (
    VALUES
        ('Pangan',           'Beras Medium',      'kg',    'Kemasan karung 5kg/10kg'),
        ('Pangan',           'Mie Instan',        'dus',   'Isi 40 bungkus per dus'),
        ('Air & Sanitasi',   'Air Mineral Galon', 'galon', 'Isi ulang 19 liter'),
        ('Kesehatan & Obat', 'Selimut Tebal',     'pcs',   'Ukuran dewasa standar darurat'),
        ('Kesehatan & Obat', 'Paket P3K Darurat', 'paket', 'Obat luka, perban, antiseptik, parasetamol')
) AS v(nama_kategori, nama_bahan, satuan, keterangan)
JOIN kategori_bantuan k ON k.nama_kategori = v.nama_kategori
ON CONFLICT (nama_bahan, satuan) DO NOTHING;

-- 6. STOK GUDANG AWAL
INSERT INTO stok_gudang (id_bahan, jumlah_tersedia, lokasi_gudang)
SELECT b.id_bahan, v.jumlah_tersedia, v.lokasi_gudang
FROM (
    VALUES
        ('Beras Medium',      'kg',    500, 'Gudang Utama - Rak A1'),
        ('Mie Instan',        'dus',   150, 'Gudang Utama - Rak A2'),
        ('Air Mineral Galon', 'galon', 200, 'Gudang Utama - Rak B1'),
        ('Selimut Tebal',     'pcs',   100, 'Gudang Utama - Rak C1'),
        ('Paket P3K Darurat', 'paket',  80, 'Gudang Utama - Rak C2')
) AS v(nama_bahan, satuan, jumlah_tersedia, lokasi_gudang)
JOIN bahan_bantuan b ON b.nama_bahan = v.nama_bahan AND b.satuan = v.satuan
ON CONFLICT (id_bahan) DO NOTHING;
