-- Demo pemanggilan Views
SELECT * FROM v_ringkasan_posko;
SELECT * FROM v_stok_bahan;
SELECT * FROM v_rekap_pengiriman;
SELECT * FROM v_selisih_penerimaan;

-- 1. Demo sp_buat_permintaan
CALL sp_buat_permintaan(1, 2, 'Kebutuhan tambahan minggu kedua', ARRAY[2, 4, 8], ARRAY[20, 30, 15]);

SELECT * FROM permintaan_posko WHERE id_permintaan = 4;
SELECT dp.id_detail_permintaan, dp.id_permintaan, b.nama_bahan, dp.jumlah_diminta
FROM detail_permintaan dp
JOIN bahan_bantuan b ON b.id_bahan = dp.id_bahan
WHERE dp.id_permintaan = 4;

-- 2. Demo sp_buat_pengiriman
CALL sp_buat_pengiriman(3, 1, 5, 'Jalur via Dampit - Tirtoyudo');

SELECT * FROM v_rekap_pengiriman WHERE id_pengiriman = 3;
SELECT b.nama_bahan, dp.jumlah_dikirim, s.jumlah_tersedia AS stok_sesudah, pp.status AS status_permintaan
FROM detail_pengiriman dp
JOIN pengiriman pg ON pg.id_pengiriman = dp.id_pengiriman
JOIN bahan_bantuan b ON b.id_bahan = dp.id_bahan
JOIN stok_gudang s ON s.id_bahan = dp.id_bahan
JOIN permintaan_posko pp ON pp.id_permintaan = pg.id_permintaan
WHERE dp.id_pengiriman = 3;

-- 3. Demo sp_update_status_pengiriman
CALL sp_update_status_pengiriman(2, 6, 'terkirim', 'uploads/bukti/pgr2_tiba.jpg', -8.257300, 112.886900, 'Diterima pengurus posko');

SELECT id_pengiriman, status, waktu_berangkat, waktu_tiba
FROM pengiriman WHERE id_pengiriman = 2;
SELECT * FROM bukti_pengiriman WHERE id_pengiriman = 2;

-- 4. Demo sp_konfirmasi_penerimaan
CALL sp_konfirmasi_penerimaan(2, 3, ARRAY[1, 5, 6], ARRAY[150, 10, 18], 'Masker kurang 2 box');

SELECT kp.id_konfirmasi, kp.id_pengiriman, kp.id_koordinator, kp.status_konfirmasi,
       kp.catatan, pg.status AS status_pengiriman, pp.status AS status_permintaan
FROM konfirmasi_penerimaan kp
JOIN pengiriman pg ON pg.id_pengiriman = kp.id_pengiriman
LEFT JOIN permintaan_posko pp ON pp.id_permintaan = pg.id_permintaan
WHERE kp.id_konfirmasi = 2;

SELECT dk.id_detail_konfirmasi, b.nama_bahan, dp.jumlah_dikirim,
       dk.jumlah_diterima, dk.catatan_selisih
FROM detail_konfirmasi dk
JOIN detail_pengiriman dp ON dp.id_detail_pengiriman = dk.id_detail_pengiriman
JOIN bahan_bantuan b ON b.id_bahan = dp.id_bahan
WHERE dk.id_konfirmasi = 2;