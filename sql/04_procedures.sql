-- 1. sp_buat_permintaan
CREATE OR REPLACE PROCEDURE sp_buat_permintaan(
    p_id_posko      INT,
    p_id_user       INT,
    p_catatan       VARCHAR,
    p_bahan         INT[],
    p_jumlah        INT[],
    INOUT p_id_permintaan INT DEFAULT NULL
)
LANGUAGE plpgsql AS $$
DECLARE
    i INT;
BEGIN
    IF NOT EXISTS (SELECT 1 FROM posko WHERE id_posko = p_id_posko AND id_koordinator = p_id_user AND status_posko = 'aktif') THEN
        RAISE EXCEPTION 'User % bukan koordinator posko aktif %', p_id_user, p_id_posko;
    END IF;
    IF p_bahan IS NULL OR cardinality(p_bahan) = 0
       OR cardinality(p_bahan) <> cardinality(p_jumlah) THEN
        RAISE EXCEPTION 'Daftar bahan dan jumlah tidak valid';
    END IF;
    INSERT INTO permintaan_posko (id_posko, id_user, catatan)
    VALUES (p_id_posko, p_id_user, p_catatan)
    RETURNING id_permintaan INTO p_id_permintaan;
    FOR i IN 1 .. cardinality(p_bahan) LOOP
        INSERT INTO detail_permintaan (id_permintaan, id_bahan, jumlah_diminta)
        VALUES (p_id_permintaan, p_bahan[i], p_jumlah[i]);
    END LOOP;
    INSERT INTO log_aktivitas (id_user, aksi, nama_tabel, id_record, keterangan)
    VALUES (p_id_user, 'INSERT', 'permintaan_posko', p_id_permintaan, 'Koordinator mengajukan permintaan');
END;
$$;

-- 2. sp_buat_pengiriman
CREATE OR REPLACE PROCEDURE sp_buat_pengiriman(
    p_id_permintaan INT,
    p_id_admin      INT,
    p_id_pengirim   INT,
    p_catatan       VARCHAR DEFAULT NULL,
    INOUT p_id_pengiriman INT DEFAULT NULL
)
LANGUAGE plpgsql AS $$
DECLARE
    v_id_posko INT;
    r RECORD;
BEGIN
    SELECT id_posko INTO v_id_posko
      FROM permintaan_posko
     WHERE id_permintaan = p_id_permintaan AND status = 'menunggu';
    IF v_id_posko IS NULL THEN
        RAISE EXCEPTION 'Permintaan % tidak ditemukan atau tidak berstatus menunggu', p_id_permintaan;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM users u JOIN roles r2 ON r2.id_role = u.id_role
                    WHERE u.id_user = p_id_admin AND r2.nama_role = 'admin' AND u.status_aktif) THEN
        RAISE EXCEPTION 'User % bukan admin aktif', p_id_admin;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM users u JOIN roles r2 ON r2.id_role = u.id_role
                    WHERE u.id_user = p_id_pengirim AND r2.nama_role = 'pengirim' AND u.status_aktif) THEN
        RAISE EXCEPTION 'User % bukan pengirim aktif', p_id_pengirim;
    END IF;
    FOR r IN SELECT dp.id_bahan, dp.jumlah_diminta, b.nama_bahan,
                    COALESCE(s.jumlah_tersedia, 0) AS stok
               FROM detail_permintaan dp
               JOIN bahan_bantuan b ON b.id_bahan = dp.id_bahan
               LEFT JOIN stok_gudang s ON s.id_bahan = dp.id_bahan
              WHERE dp.id_permintaan = p_id_permintaan LOOP
        IF r.stok < r.jumlah_diminta THEN
            RAISE EXCEPTION 'Stok % tidak cukup (tersedia %, diminta %)',
                  r.nama_bahan, r.stok, r.jumlah_diminta;
        END IF;
    END LOOP;
    INSERT INTO pengiriman (id_posko, id_admin, id_pengirim, id_permintaan, catatan)
    VALUES (v_id_posko, p_id_admin, p_id_pengirim, p_id_permintaan, p_catatan)
    RETURNING id_pengiriman INTO p_id_pengiriman;
    INSERT INTO detail_pengiriman (id_pengiriman, id_bahan, jumlah_dikirim)
    SELECT p_id_pengiriman, id_bahan, jumlah_diminta
      FROM detail_permintaan
     WHERE id_permintaan = p_id_permintaan;
    UPDATE stok_gudang s
       SET jumlah_tersedia = s.jumlah_tersedia - dp.jumlah_diminta,
           updated_at      = CURRENT_TIMESTAMP
      FROM detail_permintaan dp
     WHERE dp.id_permintaan = p_id_permintaan AND s.id_bahan = dp.id_bahan;
    UPDATE permintaan_posko SET status = 'diproses' WHERE id_permintaan = p_id_permintaan;
    INSERT INTO log_aktivitas (id_user, aksi, nama_tabel, id_record, keterangan)
    VALUES (p_id_admin, 'INSERT', 'pengiriman', p_id_pengiriman,
            'Admin membuat pengiriman dari permintaan ' || p_id_permintaan);
END;
$$;

-- 3. sp_update_status_pengiriman
CREATE OR REPLACE PROCEDURE sp_update_status_pengiriman(
    p_id_pengiriman INT,
    p_id_pengirim   INT,
    p_status_baru   VARCHAR,
    p_path_foto     VARCHAR DEFAULT NULL,
    p_latitude      NUMERIC DEFAULT NULL,
    p_longitude     NUMERIC DEFAULT NULL,
    p_keterangan    VARCHAR DEFAULT NULL
)
LANGUAGE plpgsql AS $$
DECLARE
    v_status_lama VARCHAR;
BEGIN
    SELECT status INTO v_status_lama
      FROM pengiriman
     WHERE id_pengiriman = p_id_pengiriman AND id_pengirim = p_id_pengirim;
    IF v_status_lama IS NULL THEN
        RAISE EXCEPTION 'Pengiriman % bukan tugas pengirim %', p_id_pengiriman, p_id_pengirim;
    END IF;
    IF v_status_lama = 'direncanakan' AND p_status_baru = 'dalam_perjalanan' THEN
        UPDATE pengiriman SET status = p_status_baru, waktu_berangkat = CURRENT_TIMESTAMP
         WHERE id_pengiriman = p_id_pengiriman;
    ELSIF v_status_lama = 'dalam_perjalanan' AND p_status_baru = 'terkirim' THEN
        IF p_path_foto IS NULL THEN
            RAISE EXCEPTION 'Status terkirim wajib disertai foto bukti pengiriman';
        END IF;
        UPDATE pengiriman SET status = p_status_baru, waktu_tiba = CURRENT_TIMESTAMP
         WHERE id_pengiriman = p_id_pengiriman;
    ELSE
        RAISE EXCEPTION 'Perubahan status % -> % tidak diizinkan', v_status_lama, p_status_baru;
    END IF;
    IF p_path_foto IS NOT NULL THEN
        INSERT INTO bukti_pengiriman (id_pengiriman, path_foto, latitude, longitude, keterangan)
        VALUES (p_id_pengiriman, p_path_foto, p_latitude, p_longitude, p_keterangan);
    END IF;
    INSERT INTO log_aktivitas (id_user, aksi, nama_tabel, id_record, keterangan)
    VALUES (p_id_pengirim, 'UPDATE', 'pengiriman', p_id_pengiriman,
            'Status ' || v_status_lama || ' -> ' || p_status_baru);
END;
$$;

-- 4. sp_konfirmasi_penerimaan
CREATE OR REPLACE PROCEDURE sp_konfirmasi_penerimaan(
    p_id_pengiriman  INT,
    p_id_koordinator INT,
    p_bahan          INT[],
    p_jumlah         INT[],
    p_catatan        VARCHAR DEFAULT NULL,
    INOUT p_id_konfirmasi INT DEFAULT NULL
)
LANGUAGE plpgsql AS $$
DECLARE
    v_id_permintaan INT;
    v_pos           INT;
    v_diterima      INT;
    v_ada_selisih   BOOLEAN := FALSE;
    r RECORD;
BEGIN
    SELECT pg.id_permintaan INTO v_id_permintaan
      FROM pengiriman pg
      JOIN posko ps ON ps.id_posko = pg.id_posko
     WHERE pg.id_pengiriman = p_id_pengiriman
       AND pg.status = 'terkirim'
       AND ps.id_koordinator = p_id_koordinator;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Pengiriman % belum terkirim atau bukan untuk posko koordinator %',
              p_id_pengiriman, p_id_koordinator;
    END IF;
    INSERT INTO konfirmasi_penerimaan (id_pengiriman, id_koordinator, status_konfirmasi, catatan)
    VALUES (p_id_pengiriman, p_id_koordinator, 'sesuai', p_catatan)
    RETURNING id_konfirmasi INTO p_id_konfirmasi;
    FOR r IN SELECT dp.id_detail_pengiriman, dp.id_bahan, dp.jumlah_dikirim, b.satuan
               FROM detail_pengiriman dp
               JOIN bahan_bantuan b ON b.id_bahan = dp.id_bahan
              WHERE dp.id_pengiriman = p_id_pengiriman LOOP
        v_pos := array_position(p_bahan, r.id_bahan);
        IF v_pos IS NULL THEN
            RAISE EXCEPTION 'Jumlah diterima untuk bahan % belum diisi', r.id_bahan;
        END IF;
        v_diterima := p_jumlah[v_pos];
        INSERT INTO detail_konfirmasi (id_konfirmasi, id_detail_pengiriman, jumlah_diterima, catatan_selisih)
        VALUES (p_id_konfirmasi, r.id_detail_pengiriman, v_diterima,
                CASE WHEN v_diterima <> r.jumlah_dikirim
                     THEN 'Selisih ' || (r.jumlah_dikirim - v_diterima) || ' ' || r.satuan END);
        IF v_diterima <> r.jumlah_dikirim THEN
            v_ada_selisih := TRUE;
        END IF;
    END LOOP;
    UPDATE konfirmasi_penerimaan
       SET status_konfirmasi = CASE WHEN v_ada_selisih THEN 'ada_selisih' ELSE 'sesuai' END
     WHERE id_konfirmasi = p_id_konfirmasi;
    UPDATE pengiriman
       SET status = CASE WHEN v_ada_selisih THEN 'ada_selisih' ELSE 'dikonfirmasi' END
     WHERE id_pengiriman = p_id_pengiriman;
    IF v_id_permintaan IS NOT NULL THEN
        UPDATE permintaan_posko SET status = 'terpenuhi' WHERE id_permintaan = v_id_permintaan;
    END IF;
    INSERT INTO log_aktivitas (id_user, aksi, nama_tabel, id_record, keterangan)
    VALUES (p_id_koordinator, 'INSERT', 'konfirmasi_penerimaan', p_id_konfirmasi,
            'Konfirmasi penerimaan: ' || CASE WHEN v_ada_selisih THEN 'ada_selisih' ELSE 'sesuai' END);
END;
$$;