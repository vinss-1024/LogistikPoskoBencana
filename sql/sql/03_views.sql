CREATE OR REPLACE VIEW v_ringkasan_posko AS
SELECT p.id_posko,
       p.nama_posko,
       p.desa_kecamatan,
       u.nama                                         AS koordinator,
       p.jumlah_pengungsi,
       p.status_posko,
       (SELECT COUNT(*) FROM permintaan_posko pp
         WHERE pp.id_posko = p.id_posko AND pp.status = 'menunggu')            AS permintaan_menunggu,
       (SELECT COUNT(*) FROM pengiriman pg
         WHERE pg.id_posko = p.id_posko
           AND pg.status IN ('direncanakan', 'dalam_perjalanan', 'terkirim'))  AS pengiriman_aktif,
       (SELECT MAX(pg.waktu_tiba) FROM pengiriman pg
         WHERE pg.id_posko = p.id_posko)                                       AS terakhir_menerima
FROM posko p
JOIN users u ON u.id_user = p.id_koordinator;

-- 2. Stok Bahan
CREATE OR REPLACE VIEW v_stok_bahan AS
SELECT b.id_bahan,
       k.nama_kategori,
       b.nama_bahan,
       b.satuan,
       COALESCE(s.jumlah_tersedia, 0) AS jumlah_tersedia,
       s.lokasi_gudang,
       CASE
           WHEN COALESCE(s.jumlah_tersedia, 0) = 0  THEN 'habis'
           WHEN s.jumlah_tersedia < 50              THEN 'menipis'
           ELSE 'aman'
       END AS status_stok,
       s.updated_at
FROM bahan_bantuan b
JOIN kategori_bantuan k ON k.id_kategori = b.id_kategori
LEFT JOIN stok_gudang s ON s.id_bahan = b.id_bahan;

-- 3. Rekap Pengiriman
CREATE OR REPLACE VIEW v_rekap_pengiriman AS
SELECT pg.id_pengiriman,
       pg.tanggal_dibuat::date              AS tanggal,
       ps.nama_posko                        AS posko_tujuan,
       ad.nama                              AS admin,
       kr.nama                              AS pengirim,
       pg.id_permintaan,
       COUNT(dp.id_detail_pengiriman)       AS jumlah_item,
       COALESCE(SUM(dp.jumlah_dikirim), 0)  AS total_dikirim,
       pg.waktu_berangkat,
       pg.waktu_tiba,
       pg.status
FROM pengiriman pg
JOIN posko ps ON ps.id_posko = pg.id_posko
JOIN users ad ON ad.id_user  = pg.id_admin
JOIN users kr ON kr.id_user  = pg.id_pengirim
LEFT JOIN detail_pengiriman dp ON dp.id_pengiriman = pg.id_pengiriman
GROUP BY pg.id_pengiriman, ps.nama_posko, ad.nama, kr.nama;

-- 4. Selisih Penerimaan
CREATE OR REPLACE VIEW v_selisih_penerimaan AS
SELECT kp.id_konfirmasi,
       pg.id_pengiriman,
       ps.nama_posko,
       b.nama_bahan,
       b.satuan,
       dp.jumlah_dikirim,
       dk.jumlah_diterima,
       dp.jumlah_dikirim - dk.jumlah_diterima AS selisih,
       dk.catatan_selisih,
       kp.waktu_konfirmasi
FROM detail_konfirmasi dk
JOIN konfirmasi_penerimaan kp ON kp.id_konfirmasi = dk.id_konfirmasi
JOIN detail_pengiriman dp     ON dp.id_detail_pengiriman = dk.id_detail_pengiriman
JOIN pengiriman pg            ON pg.id_pengiriman = dp.id_pengiriman
JOIN posko ps                 ON ps.id_posko = pg.id_posko
JOIN bahan_bantuan b          ON b.id_bahan = dp.id_bahan
WHERE dk.jumlah_diterima <> dp.jumlah_dikirim;