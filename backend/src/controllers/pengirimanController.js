const fs = require('fs');
const { put, del } = require('@vercel/blob');
const { pool } = require('../config/db');
const { successResponse, errorResponse } = require('../utils/response');
const { catatLog } = require('../utils/logger');
const { generateUniqueFilename } = require('../middlewares/uploadMiddleware');

const ALLOWED_STATUS_PENGIRIMAN = [
  'direncanakan',
  'dalam_perjalanan',
  'terkirim',
  'dikonfirmasi',
  'ada_selisih',
  'dibatalkan',
];

function parsePositiveInt(value) {
  if (typeof value === 'number') {
    return Number.isInteger(value) && value > 0 ? value : null;
  }
  if (typeof value === 'string' && /^\d+$/.test(value.trim())) {
    const parsed = Number(value.trim());
    return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
  }
  return null;
}

function parseNonNegativeInt(value) {
  if (typeof value === 'number') {
    return Number.isInteger(value) && value >= 0 ? value : null;
  }
  if (typeof value === 'string' && /^\d+$/.test(value.trim())) {
    const parsed = Number(value.trim());
    return Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : null;
  }
  return null;
}

function parseOptionalCoordinate(value, min, max, fieldName) {
  if (value === undefined || value === null || value === '') {
    return { value: null, error: null };
  }
  const num = Number(value);
  if (Number.isNaN(num) || !Number.isFinite(num) || num < min || num > max) {
    return {
      value: null,
      error: `${fieldName} harus berupa angka antara ${min} sampai ${max}`,
    };
  }
  return { value: num, error: null };
}

function cleanupUploadedFiles(files) {
  if (!Array.isArray(files)) return;
  for (const file of files) {
    if (file && file.path) {
      fs.unlink(file.path, () => {});
    }
  }
}

// Helper mengambil detail lengkap 1 pengiriman (header + items + bukti + konfirmasi)
async function getPengirimanLengkapById(executor, idPengiriman) {
  const headerResult = await executor.query(
    `SELECT
      pg.id_pengiriman,
      pg.id_posko,
      p.nama_posko,
      p.alamat AS alamat_posko,
      p.desa_kecamatan,
      p.latitude AS latitude_posko,
      p.longitude AS longitude_posko,
      p.id_koordinator,
      u_koor.nama AS nama_koordinator,
      u_koor.no_hp AS no_hp_koordinator,
      pg.id_admin,
      u_admin.nama AS nama_admin,
      pg.id_pengirim,
      u_pengirim.nama AS nama_pengirim,
      u_pengirim.no_hp AS no_hp_pengirim,
      pg.id_permintaan,
      pg.tanggal_dibuat,
      pg.waktu_berangkat,
      pg.waktu_tiba,
      pg.status,
      pg.catatan
    FROM pengiriman pg
    JOIN posko p ON p.id_posko = pg.id_posko
    JOIN users u_koor ON u_koor.id_user = p.id_koordinator
    JOIN users u_admin ON u_admin.id_user = pg.id_admin
    JOIN users u_pengirim ON u_pengirim.id_user = pg.id_pengirim
    WHERE pg.id_pengiriman = $1`,
    [idPengiriman]
  );

  if (headerResult.rows.length === 0) {
    return null;
  }

  const itemsResult = await executor.query(
    `SELECT
      dp.id_detail_pengiriman,
      dp.id_pengiriman,
      dp.id_bahan,
      b.nama_bahan,
      b.satuan,
      dp.jumlah_dikirim
    FROM detail_pengiriman dp
    JOIN bahan_bantuan b ON b.id_bahan = dp.id_bahan
    WHERE dp.id_pengiriman = $1
    ORDER BY dp.id_detail_pengiriman ASC`,
    [idPengiriman]
  );

  const buktiResult = await executor.query(
    `SELECT
      id_bukti,
      id_pengiriman,
      path_foto,
      waktu_upload,
      latitude,
      longitude,
      keterangan
    FROM bukti_pengiriman
    WHERE id_pengiriman = $1
    ORDER BY id_bukti ASC`,
    [idPengiriman]
  );

  const konfirmasiResult = await executor.query(
    `SELECT
      kp.id_konfirmasi,
      kp.id_pengiriman,
      kp.id_koordinator,
      u.nama AS nama_koordinator,
      kp.waktu_konfirmasi,
      kp.status_konfirmasi,
      kp.catatan
    FROM konfirmasi_penerimaan kp
    JOIN users u ON u.id_user = kp.id_koordinator
    WHERE kp.id_pengiriman = $1`,
    [idPengiriman]
  );

  let konfirmasi = null;
  if (konfirmasiResult.rows.length > 0) {
    const konfHeader = konfirmasiResult.rows[0];
    const detailKonfResult = await executor.query(
      `SELECT
        dk.id_detail_konfirmasi,
        dk.id_konfirmasi,
        dk.id_detail_pengiriman,
        dp.id_bahan,
        b.nama_bahan,
        b.satuan,
        dp.jumlah_dikirim,
        dk.jumlah_diterima,
        (dp.jumlah_dikirim - dk.jumlah_diterima) AS selisih,
        dk.catatan_selisih
      FROM detail_konfirmasi dk
      JOIN detail_pengiriman dp ON dp.id_detail_pengiriman = dk.id_detail_pengiriman
      JOIN bahan_bantuan b ON b.id_bahan = dp.id_bahan
      WHERE dk.id_konfirmasi = $1
      ORDER BY dk.id_detail_konfirmasi ASC`,
      [konfHeader.id_konfirmasi]
    );

    konfirmasi = {
      ...konfHeader,
      items: detailKonfResult.rows,
    };
  }

  return {
    ...headerResult.rows[0],
    items: itemsResult.rows,
    bukti: buktiResult.rows,
    konfirmasi,
  };
}

// GET /api/pengiriman (Admin, Pengirim, Koordinator)
// Query opsional: ?status=, ?id_posko=, ?search=
async function getAllPengiriman(req, res, next) {
  try {
    const { status, id_posko, search } = req.query;
    const conditions = [];
    const params = [];

    // Pembatasan data berdasarkan role
    if (req.user.nama_role === 'pengirim') {
      params.push(req.user.id_user);
      conditions.push(`pg.id_pengirim = $${params.length}`);
    } else if (req.user.nama_role === 'koordinator') {
      params.push(req.user.id_user);
      conditions.push(
        `pg.id_posko IN (SELECT id_posko FROM posko WHERE id_koordinator = $${params.length})`
      );
    }

    if (status !== undefined && String(status).trim() !== '') {
      const normalizedStatus = String(status).trim().toLowerCase();
      if (!ALLOWED_STATUS_PENGIRIMAN.includes(normalizedStatus)) {
        return errorResponse(res, {
          statusCode: 400,
          message: `Filter status tidak valid. Pilihan: ${ALLOWED_STATUS_PENGIRIMAN.join(', ')}`,
        });
      }
      params.push(normalizedStatus);
      conditions.push(`pg.status = $${params.length}`);
    }

    if (id_posko !== undefined && String(id_posko).trim() !== '') {
      const parsedPoskoId = parsePositiveInt(id_posko);
      if (!parsedPoskoId) {
        return errorResponse(res, {
          statusCode: 400,
          message: 'Filter id_posko harus berupa angka positif',
        });
      }
      params.push(parsedPoskoId);
      conditions.push(`pg.id_posko = $${params.length}`);
    }

    if (search !== undefined && String(search).trim() !== '') {
      params.push(`%${String(search).trim()}%`);
      conditions.push(
        `(CAST(pg.id_pengiriman AS TEXT) ILIKE $${params.length} OR p.nama_posko ILIKE $${params.length} OR u_pengirim.nama ILIKE $${params.length})`
      );
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const result = await pool.query(
      `SELECT
        pg.id_pengiriman,
        pg.id_posko,
        p.nama_posko,
        p.desa_kecamatan,
        pg.id_admin,
        u_admin.nama AS nama_admin,
        pg.id_pengirim,
        u_pengirim.nama AS nama_pengirim,
        p.id_koordinator,
        u_koor.nama AS nama_koordinator,
        pg.id_permintaan,
        pg.tanggal_dibuat,
        pg.waktu_berangkat,
        pg.waktu_tiba,
        pg.status,
        pg.catatan,
        (SELECT COUNT(*)::int FROM detail_pengiriman dp WHERE dp.id_pengiriman = pg.id_pengiriman) AS jumlah_item,
        (SELECT COUNT(*)::int FROM bukti_pengiriman bp WHERE bp.id_pengiriman = pg.id_pengiriman) AS jumlah_bukti
      FROM pengiriman pg
      JOIN posko p ON p.id_posko = pg.id_posko
      JOIN users u_admin ON u_admin.id_user = pg.id_admin
      JOIN users u_pengirim ON u_pengirim.id_user = pg.id_pengirim
      JOIN users u_koor ON u_koor.id_user = p.id_koordinator
      ${whereClause}
      ORDER BY pg.id_pengiriman DESC`,
      params
    );

    return successResponse(res, {
      statusCode: 200,
      message: 'Berhasil mengambil daftar pengiriman',
      data: result.rows,
    });
  } catch (err) {
    return next(err);
  }
}

// GET /api/pengiriman/:id (Admin, Pengirim terkait, Koordinator posko terkait)
async function getPengirimanById(req, res, next) {
  try {
    const idPengiriman = parsePositiveInt(req.params.id);
    if (!idPengiriman) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'ID pengiriman tidak valid',
      });
    }

    const pengiriman = await getPengirimanLengkapById(pool, idPengiriman);
    if (!pengiriman) {
      return errorResponse(res, {
        statusCode: 404,
        message: 'Pengiriman tidak ditemukan',
      });
    }

    if (req.user.nama_role === 'pengirim' && pengiriman.id_pengirim !== req.user.id_user) {
      return errorResponse(res, {
        statusCode: 403,
        message: 'Akses ditolak. Pengiriman ini tidak ditugaskan kepada Anda',
      });
    }

    if (req.user.nama_role === 'koordinator' && pengiriman.id_koordinator !== req.user.id_user) {
      return errorResponse(res, {
        statusCode: 403,
        message: 'Akses ditolak. Pengiriman ini bukan untuk posko Anda',
      });
    }

    return successResponse(res, {
      statusCode: 200,
      message: 'Berhasil mengambil detail pengiriman',
      data: pengiriman,
    });
  } catch (err) {
    return next(err);
  }
}

// POST /api/pengiriman (Khusus Admin — SQL Transaction + FOR UPDATE)
async function createPengiriman(req, res, next) {
  const client = await pool.connect();
  try {
    const { id_posko, id_pengirim, id_permintaan = null, catatan = null, items } = req.body || {};

    const parsedPoskoId = parsePositiveInt(id_posko);
    if (!parsedPoskoId) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'id_posko wajib diisi dengan angka valid',
      });
    }

    const parsedPengirimId = parsePositiveInt(id_pengirim);
    if (!parsedPengirimId) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'id_pengirim wajib diisi dengan angka valid',
      });
    }

    let parsedPermintaanId = null;
    if (id_permintaan !== undefined && id_permintaan !== null && id_permintaan !== '') {
      parsedPermintaanId = parsePositiveInt(id_permintaan);
      if (!parsedPermintaanId) {
        return errorResponse(res, {
          statusCode: 400,
          message: 'id_permintaan harus berupa angka positif jika diisi',
        });
      }
    }

    const cleanedCatatan =
      catatan !== undefined && catatan !== null && String(catatan).trim() !== ''
        ? String(catatan).trim()
        : null;

    if (cleanedCatatan && cleanedCatatan.length > 255) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'catatan maksimal 255 karakter',
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'Field items wajib berupa array dengan minimal 1 bahan bantuan',
      });
    }

    // Validasi items: tidak ada duplikat id_bahan dan jumlah_dikirim > 0
    const normalizedItems = [];
    const seenBahanIds = new Set();

    for (let i = 0; i < items.length; i += 1) {
      const item = items[i] || {};
      const parsedBahanId = parsePositiveInt(item.id_bahan);
      const parsedJumlah = parsePositiveInt(item.jumlah_dikirim);

      if (!parsedBahanId) {
        return errorResponse(res, {
          statusCode: 400,
          message: `Item ke-${i + 1}: id_bahan wajib berupa angka positif`,
        });
      }

      if (!parsedJumlah) {
        return errorResponse(res, {
          statusCode: 400,
          message: `Item ke-${i + 1}: jumlah_dikirim wajib berupa bilangan bulat > 0`,
        });
      }

      if (seenBahanIds.has(parsedBahanId)) {
        return errorResponse(res, {
          statusCode: 400,
          message: `Terdapat duplikat id_bahan (${parsedBahanId}) di dalam daftar items`,
        });
      }

      seenBahanIds.add(parsedBahanId);
      normalizedItems.push({
        id_bahan: parsedBahanId,
        jumlah_dikirim: parsedJumlah,
      });
    }

    // Urutkan berdasarkan id_bahan agar penguncian baris FOR UPDATE konsisten (mencegah deadlock)
    normalizedItems.sort((a, b) => a.id_bahan - b.id_bahan);

    await client.query('BEGIN');

    // 1. Validasi posko ada dan aktif
    const poskoResult = await client.query(
      'SELECT id_posko, nama_posko, status_posko FROM posko WHERE id_posko = $1',
      [parsedPoskoId]
    );
    if (poskoResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return errorResponse(res, {
        statusCode: 404,
        message: 'Posko tujuan tidak ditemukan',
      });
    }
    const posko = poskoResult.rows[0];
    if (posko.status_posko !== 'aktif') {
      await client.query('ROLLBACK');
      return errorResponse(res, {
        statusCode: 400,
        message: `Posko "${posko.nama_posko}" tidak berstatus aktif (status: ${posko.status_posko})`,
      });
    }

    // 2. Validasi pengirim ada, role 'pengirim', dan status_aktif = true
    const pengirimResult = await client.query(
      `SELECT u.id_user, u.nama, u.status_aktif, r.nama_role
      FROM users u
      JOIN roles r ON r.id_role = u.id_role
      WHERE u.id_user = $1`,
      [parsedPengirimId]
    );
    if (pengirimResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return errorResponse(res, {
        statusCode: 400,
        message: 'User pengirim tidak ditemukan',
      });
    }
    const pengirim = pengirimResult.rows[0];
    if (pengirim.nama_role !== 'pengirim') {
      await client.query('ROLLBACK');
      return errorResponse(res, {
        statusCode: 400,
        message: 'User yang dipilih bukan memiliki role pengirim',
      });
    }
    if (!pengirim.status_aktif) {
      await client.query('ROLLBACK');
      return errorResponse(res, {
        statusCode: 400,
        message: 'User pengirim tersebut sedang tidak aktif',
      });
    }

    // 3. Jika id_permintaan diisi, validasi permintaan
    if (parsedPermintaanId !== null) {
      const permintaanResult = await client.query(
        'SELECT id_permintaan, id_posko, status FROM permintaan_posko WHERE id_permintaan = $1 FOR UPDATE',
        [parsedPermintaanId]
      );
      if (permintaanResult.rows.length === 0) {
        await client.query('ROLLBACK');
        return errorResponse(res, {
          statusCode: 404,
          message: 'Permintaan posko tidak ditemukan',
        });
      }

      const permintaan = permintaanResult.rows[0];
      if (permintaan.id_posko !== parsedPoskoId) {
        await client.query('ROLLBACK');
        return errorResponse(res, {
          statusCode: 400,
          message: 'id_posko tujuan tidak sesuai dengan posko pada permintaan tersebut',
        });
      }

      if (permintaan.status !== 'menunggu') {
        await client.query('ROLLBACK');
        return errorResponse(res, {
          statusCode: 400,
          message: `Permintaan #${parsedPermintaanId} tidak dapat diproses karena status saat ini adalah '${permintaan.status}'`,
        });
      }
    }

    // 4. Kunci stok gudang dengan FOR UPDATE dan validasi kecukupan stok untuk setiap item
    for (const item of normalizedItems) {
      const stokResult = await client.query(
        `SELECT sg.jumlah_tersedia, bb.nama_bahan, bb.satuan
        FROM stok_gudang sg
        JOIN bahan_bantuan bb ON bb.id_bahan = sg.id_bahan
        WHERE sg.id_bahan = $1
        FOR UPDATE OF sg`,
        [item.id_bahan]
      );

      if (stokResult.rows.length === 0) {
        await client.query('ROLLBACK');
        return errorResponse(res, {
          statusCode: 400,
          message: `Bahan bantuan dengan id_bahan ${item.id_bahan} tidak ditemukan atau belum memiliki data stok gudang`,
        });
      }

      const stok = stokResult.rows[0];
      if (stok.jumlah_tersedia < item.jumlah_dikirim) {
        await client.query('ROLLBACK');
        return errorResponse(res, {
          statusCode: 400,
          message: `Stok gudang tidak mencukupi untuk "${stok.nama_bahan}" (tersedia: ${stok.jumlah_tersedia} ${stok.satuan}, diminta dikirim: ${item.jumlah_dikirim} ${stok.satuan})`,
        });
      }
    }

    // 5. Insert header pengiriman
    const insertPengiriman = await client.query(
      `INSERT INTO pengiriman (id_posko, id_admin, id_pengirim, id_permintaan, status, catatan)
      VALUES ($1, $2, $3, $4, 'direncanakan', $5)
      RETURNING id_pengiriman`,
      [parsedPoskoId, req.user.id_user, parsedPengirimId, parsedPermintaanId, cleanedCatatan]
    );

    const idPengiriman = insertPengiriman.rows[0].id_pengiriman;

    // 6. Insert detail_pengiriman dan kurangi stok_gudang
    for (const item of normalizedItems) {
      await client.query(
        `INSERT INTO detail_pengiriman (id_pengiriman, id_bahan, jumlah_dikirim)
        VALUES ($1, $2, $3)`,
        [idPengiriman, item.id_bahan, item.jumlah_dikirim]
      );

      await client.query(
        `UPDATE stok_gudang
        SET jumlah_tersedia = jumlah_tersedia - $1,
            updated_at = CURRENT_TIMESTAMP
        WHERE id_bahan = $2`,
        [item.jumlah_dikirim, item.id_bahan]
      );
    }

    // 7. Jika terkait permintaan, ubah status permintaan menjadi 'diproses'
    if (parsedPermintaanId !== null) {
      await client.query(
        `UPDATE permintaan_posko
        SET status = 'diproses'
        WHERE id_permintaan = $1`,
        [parsedPermintaanId]
      );
    }

    // 8. Catat log aktivitas
    await catatLog(client, {
      id_user: req.user.id_user,
      aksi: 'CREATE',
      nama_tabel: 'pengiriman',
      id_record: idPengiriman,
      keterangan: `Membuat pengiriman #${idPengiriman} ke "${posko.nama_posko}" oleh pengirim ${pengirim.nama} (${normalizedItems.length} item${parsedPermintaanId ? `, dari permintaan #${parsedPermintaanId}` : ''})`,
    });

    const dataLengkap = await getPengirimanLengkapById(client, idPengiriman);

    await client.query('COMMIT');

    return successResponse(res, {
      statusCode: 201,
      message: 'Pengiriman berhasil dibuat dan stok gudang telah dikurangi',
      data: dataLengkap,
    });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});

    if (err.code === '23505') {
      return errorResponse(res, {
        statusCode: 409,
        message: 'Permintaan tersebut sudah memiliki pengiriman aktif (tidak diperbolehkan pengiriman ganda untuk 1 permintaan)',
      });
    }

    return next(err);
  } finally {
    client.release();
  }
}

// PATCH /api/pengiriman/:id/batal (Khusus Admin — SQL Transaction)
async function cancelPengiriman(req, res, next) {
  const client = await pool.connect();
  try {
    const idPengiriman = parsePositiveInt(req.params.id);
    if (!idPengiriman) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'ID pengiriman tidak valid',
      });
    }

    await client.query('BEGIN');

    const checkResult = await client.query(
      `SELECT pg.id_pengiriman, pg.id_posko, pg.id_permintaan, pg.status, p.nama_posko
      FROM pengiriman pg
      JOIN posko p ON p.id_posko = pg.id_posko
      WHERE pg.id_pengiriman = $1
      FOR UPDATE OF pg`,
      [idPengiriman]
    );

    if (checkResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return errorResponse(res, {
        statusCode: 404,
        message: 'Pengiriman tidak ditemukan',
      });
    }

    const pengiriman = checkResult.rows[0];
    if (pengiriman.status !== 'direncanakan') {
      await client.query('ROLLBACK');
      return errorResponse(res, {
        statusCode: 400,
        message: `Pengiriman tidak dapat dibatalkan karena status saat ini adalah '${pengiriman.status}'. Hanya pengiriman berstatus 'direncanakan' yang dapat dibatalkan`,
      });
    }

    // 1. Update status pengiriman menjadi 'dibatalkan'
    await client.query(
      `UPDATE pengiriman
      SET status = 'dibatalkan'
      WHERE id_pengiriman = $1`,
      [idPengiriman]
    );

    // 2. Kembalikan seluruh jumlah_dikirim ke stok_gudang
    const detailResult = await client.query(
      `SELECT id_bahan, jumlah_dikirim
      FROM detail_pengiriman
      WHERE id_pengiriman = $1
      ORDER BY id_bahan ASC`,
      [idPengiriman]
    );

    for (const item of detailResult.rows) {
      await client.query(
        `UPDATE stok_gudang
        SET jumlah_tersedia = jumlah_tersedia + $1,
            updated_at = CURRENT_TIMESTAMP
        WHERE id_bahan = $2`,
        [item.jumlah_dikirim, item.id_bahan]
      );
    }

    // 3. Jika terkait permintaan yang sedang 'diproses', kembalikan ke 'menunggu'
    if (pengiriman.id_permintaan !== null) {
      await client.query(
        `UPDATE permintaan_posko
        SET status = 'menunggu'
        WHERE id_permintaan = $1 AND status = 'diproses'`,
        [pengiriman.id_permintaan]
      );
    }

    // 4. Catat log aktivitas
    await catatLog(client, {
      id_user: req.user.id_user,
      aksi: 'CANCEL',
      nama_tabel: 'pengiriman',
      id_record: idPengiriman,
      keterangan: `Membatalkan pengiriman #${idPengiriman} ke "${pengiriman.nama_posko}" dan mengembalikan stok gudang`,
    });

    const dataLengkap = await getPengirimanLengkapById(client, idPengiriman);

    await client.query('COMMIT');

    return successResponse(res, {
      statusCode: 200,
      message: 'Pengiriman berhasil dibatalkan dan stok gudang telah dikembalikan',
      data: dataLengkap,
    });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    return next(err);
  } finally {
    client.release();
  }
}

// PATCH /api/pengiriman/:id/mulai (Khusus Pengirim yang ditugaskan)
async function mulaiPengiriman(req, res, next) {
  const client = await pool.connect();
  try {
    const idPengiriman = parsePositiveInt(req.params.id);
    if (!idPengiriman) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'ID pengiriman tidak valid',
      });
    }

    await client.query('BEGIN');

    const checkResult = await client.query(
      `SELECT pg.id_pengiriman, pg.id_pengirim, pg.status, p.nama_posko
      FROM pengiriman pg
      JOIN posko p ON p.id_posko = pg.id_posko
      WHERE pg.id_pengiriman = $1
      FOR UPDATE OF pg`,
      [idPengiriman]
    );

    if (checkResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return errorResponse(res, {
        statusCode: 404,
        message: 'Pengiriman tidak ditemukan',
      });
    }

    const pengiriman = checkResult.rows[0];
    if (pengiriman.id_pengirim !== req.user.id_user) {
      await client.query('ROLLBACK');
      return errorResponse(res, {
        statusCode: 403,
        message: 'Akses ditolak. Pengiriman ini tidak ditugaskan kepada Anda',
      });
    }

    if (pengiriman.status !== 'direncanakan') {
      await client.query('ROLLBACK');
      return errorResponse(res, {
        statusCode: 400,
        message: `Pengiriman tidak dapat dimulai karena status saat ini adalah '${pengiriman.status}'`,
      });
    }

    await client.query(
      `UPDATE pengiriman
      SET status = 'dalam_perjalanan',
          waktu_berangkat = CURRENT_TIMESTAMP
      WHERE id_pengiriman = $1`,
      [idPengiriman]
    );

    await catatLog(client, {
      id_user: req.user.id_user,
      aksi: 'MULAI_KIRIM',
      nama_tabel: 'pengiriman',
      id_record: idPengiriman,
      keterangan: `Memulai pengiriman #${idPengiriman} menuju "${pengiriman.nama_posko}"`,
    });

    const dataLengkap = await getPengirimanLengkapById(client, idPengiriman);

    await client.query('COMMIT');

    return successResponse(res, {
      statusCode: 200,
      message: 'Pengiriman dimulai (status: dalam_perjalanan)',
      data: dataLengkap,
    });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    return next(err);
  } finally {
    client.release();
  }
}

// POST /api/pengiriman/:id/bukti (Khusus Pengirim yang ditugaskan — multer multi-upload)
// Dual-mode: unggah ke Vercel Blob jika BLOB_READ_WRITE_TOKEN tersedia, atau simpan lokal ke /uploads/
async function uploadBuktiPengiriman(req, res, next) {
  const files = req.files || [];
  const uploadedBlobUrls = [];
  const client = await pool.connect();

  try {
    const idPengiriman = parsePositiveInt(req.params.id);
    if (!idPengiriman) {
      cleanupUploadedFiles(files);
      return errorResponse(res, {
        statusCode: 400,
        message: 'ID pengiriman tidak valid',
      });
    }

    if (files.length === 0) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'Minimal 1 file foto bukti wajib diunggah pada field "foto"',
      });
    }

    const { latitude, longitude, keterangan } = req.body || {};

    const parsedLat = parseOptionalCoordinate(latitude, -90, 90, 'latitude');
    if (parsedLat.error) {
      cleanupUploadedFiles(files);
      return errorResponse(res, { statusCode: 400, message: parsedLat.error });
    }

    const parsedLng = parseOptionalCoordinate(longitude, -180, 180, 'longitude');
    if (parsedLng.error) {
      cleanupUploadedFiles(files);
      return errorResponse(res, { statusCode: 400, message: parsedLng.error });
    }

    const cleanedKeterangan =
      keterangan !== undefined && keterangan !== null && String(keterangan).trim() !== ''
        ? String(keterangan).trim()
        : null;

    if (cleanedKeterangan && cleanedKeterangan.length > 200) {
      cleanupUploadedFiles(files);
      return errorResponse(res, {
        statusCode: 400,
        message: 'keterangan maksimal 200 karakter',
      });
    }

    const useVercelBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN);
    if (process.env.VERCEL && !useVercelBlob) {
      return errorResponse(res, {
        statusCode: 500,
        message: 'BLOB_READ_WRITE_TOKEN belum dikonfigurasi di environment Vercel untuk upload foto',
      });
    }

    await client.query('BEGIN');

    const checkResult = await client.query(
      `SELECT id_pengiriman, id_pengirim, status
      FROM pengiriman
      WHERE id_pengiriman = $1
      FOR UPDATE`,
      [idPengiriman]
    );

    if (checkResult.rows.length === 0) {
      await client.query('ROLLBACK');
      cleanupUploadedFiles(files);
      return errorResponse(res, {
        statusCode: 404,
        message: 'Pengiriman tidak ditemukan',
      });
    }

    const pengiriman = checkResult.rows[0];
    if (pengiriman.id_pengirim !== req.user.id_user) {
      await client.query('ROLLBACK');
      cleanupUploadedFiles(files);
      return errorResponse(res, {
        statusCode: 403,
        message: 'Akses ditolak. Pengiriman ini tidak ditugaskan kepada Anda',
      });
    }

    if (pengiriman.status !== 'dalam_perjalanan') {
      await client.query('ROLLBACK');
      cleanupUploadedFiles(files);
      return errorResponse(res, {
        statusCode: 400,
        message: `Foto bukti hanya dapat diunggah saat pengiriman berstatus 'dalam_perjalanan' (status saat ini: '${pengiriman.status}')`,
      });
    }

    const insertedBukti = [];
    for (const file of files) {
      let pathFoto;

      if (useVercelBlob) {
        const uniqueFilename = generateUniqueFilename(file);
        const blob = await put(`bukti/${uniqueFilename}`, file.buffer, {
          access: 'public',
          contentType: file.mimetype,
        });
        uploadedBlobUrls.push(blob.url);
        pathFoto = blob.url;
      } else {
        pathFoto = `/uploads/${file.filename}`;
      }

      const insertResult = await client.query(
        `INSERT INTO bukti_pengiriman (id_pengiriman, path_foto, latitude, longitude, keterangan)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id_bukti, id_pengiriman, path_foto, waktu_upload, latitude, longitude, keterangan`,
        [idPengiriman, pathFoto, parsedLat.value, parsedLng.value, cleanedKeterangan]
      );
      insertedBukti.push(insertResult.rows[0]);
    }

    await catatLog(client, {
      id_user: req.user.id_user,
      aksi: 'UPLOAD_BUKTI',
      nama_tabel: 'bukti_pengiriman',
      id_record: insertedBukti[0].id_bukti,
      keterangan: `Mengunggah ${insertedBukti.length} foto bukti untuk pengiriman #${idPengiriman}`,
    });

    await client.query('COMMIT');

    return successResponse(res, {
      statusCode: 201,
      message: `${insertedBukti.length} foto bukti pengiriman berhasil diunggah`,
      data: insertedBukti,
    });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    cleanupUploadedFiles(files);
    if (uploadedBlobUrls.length > 0) {
      await del(uploadedBlobUrls).catch(() => {});
    }
    return next(err);
  } finally {
    client.release();
  }
}

// PATCH /api/pengiriman/:id/terkirim (Khusus Pengirim yang ditugaskan)
async function tandaiTerkirim(req, res, next) {
  const client = await pool.connect();
  try {
    const idPengiriman = parsePositiveInt(req.params.id);
    if (!idPengiriman) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'ID pengiriman tidak valid',
      });
    }

    await client.query('BEGIN');

    const checkResult = await client.query(
      `SELECT pg.id_pengiriman, pg.id_pengirim, pg.status, p.nama_posko
      FROM pengiriman pg
      JOIN posko p ON p.id_posko = pg.id_posko
      WHERE pg.id_pengiriman = $1
      FOR UPDATE OF pg`,
      [idPengiriman]
    );

    if (checkResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return errorResponse(res, {
        statusCode: 404,
        message: 'Pengiriman tidak ditemukan',
      });
    }

    const pengiriman = checkResult.rows[0];
    if (pengiriman.id_pengirim !== req.user.id_user) {
      await client.query('ROLLBACK');
      return errorResponse(res, {
        statusCode: 403,
        message: 'Akses ditolak. Pengiriman ini tidak ditugaskan kepada Anda',
      });
    }

    if (pengiriman.status !== 'dalam_perjalanan') {
      await client.query('ROLLBACK');
      return errorResponse(res, {
        statusCode: 400,
        message: `Pengiriman hanya dapat ditandai terkirim saat berstatus 'dalam_perjalanan' (status saat ini: '${pengiriman.status}')`,
      });
    }

    // Wajib minimal 1 foto bukti sudah diunggah
    const buktiCountResult = await client.query(
      'SELECT COUNT(*)::int AS total FROM bukti_pengiriman WHERE id_pengiriman = $1',
      [idPengiriman]
    );

    if (buktiCountResult.rows[0].total < 1) {
      await client.query('ROLLBACK');
      return errorResponse(res, {
        statusCode: 400,
        message: 'Minimal 1 foto bukti harus diunggah sebelum menandai terkirim',
      });
    }

    await client.query(
      `UPDATE pengiriman
      SET status = 'terkirim',
          waktu_tiba = CURRENT_TIMESTAMP
      WHERE id_pengiriman = $1`,
      [idPengiriman]
    );

    await catatLog(client, {
      id_user: req.user.id_user,
      aksi: 'TERKIRIM',
      nama_tabel: 'pengiriman',
      id_record: idPengiriman,
      keterangan: `Menandai pengiriman #${idPengiriman} ke "${pengiriman.nama_posko}" sebagai terkirim (${buktiCountResult.rows[0].total} foto bukti)`,
    });

    const dataLengkap = await getPengirimanLengkapById(client, idPengiriman);

    await client.query('COMMIT');

    return successResponse(res, {
      statusCode: 200,
      message: 'Pengiriman berhasil ditandai terkirim',
      data: dataLengkap,
    });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    return next(err);
  } finally {
    client.release();
  }
}

// POST /api/pengiriman/:id/konfirmasi (Khusus Koordinator pemilik posko — SQL Transaction)
async function konfirmasiPenerimaan(req, res, next) {
  const client = await pool.connect();
  try {
    const idPengiriman = parsePositiveInt(req.params.id);
    if (!idPengiriman) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'ID pengiriman tidak valid',
      });
    }

    const { catatan = null, items } = req.body || {};

    if (!Array.isArray(items) || items.length === 0) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'Field items wajib berupa array konfirmasi untuk setiap item pengiriman',
      });
    }

    const cleanedCatatan =
      catatan !== undefined && catatan !== null && String(catatan).trim() !== ''
        ? String(catatan).trim()
        : null;

    if (cleanedCatatan && cleanedCatatan.length > 255) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'catatan maksimal 255 karakter',
      });
    }

    await client.query('BEGIN');

    // 1. Kunci header pengiriman dan cek kepemilikan posko
    const pengirimanResult = await client.query(
      `SELECT pg.id_pengiriman, pg.id_posko, pg.id_permintaan, pg.status, p.id_koordinator, p.nama_posko
      FROM pengiriman pg
      JOIN posko p ON p.id_posko = pg.id_posko
      WHERE pg.id_pengiriman = $1
      FOR UPDATE OF pg`,
      [idPengiriman]
    );

    if (pengirimanResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return errorResponse(res, {
        statusCode: 404,
        message: 'Pengiriman tidak ditemukan',
      });
    }

    const pengiriman = pengirimanResult.rows[0];
    if (pengiriman.id_koordinator !== req.user.id_user) {
      await client.query('ROLLBACK');
      return errorResponse(res, {
        statusCode: 403,
        message: 'Akses ditolak. Anda hanya dapat mengonfirmasi pengiriman yang ditujukan ke posko Anda',
      });
    }

    if (pengiriman.status !== 'terkirim') {
      await client.query('ROLLBACK');
      return errorResponse(res, {
        statusCode: 400,
        message: `Pengiriman hanya dapat dikonfirmasi saat berstatus 'terkirim' (status saat ini: '${pengiriman.status}')`,
      });
    }

    // 2. Pastikan belum pernah dikonfirmasi
    const existingKonf = await client.query(
      'SELECT id_konfirmasi FROM konfirmasi_penerimaan WHERE id_pengiriman = $1',
      [idPengiriman]
    );
    if (existingKonf.rows.length > 0) {
      await client.query('ROLLBACK');
      return errorResponse(res, {
        statusCode: 409,
        message: 'Pengiriman ini sudah pernah dikonfirmasi sebelumnya',
      });
    }

    // 3. Ambil seluruh detail_pengiriman milik pengiriman ini
    const detailResult = await client.query(
      `SELECT
        dp.id_detail_pengiriman,
        dp.id_bahan,
        dp.jumlah_dikirim,
        b.nama_bahan,
        b.satuan
      FROM detail_pengiriman dp
      JOIN bahan_bantuan b ON b.id_bahan = dp.id_bahan
      WHERE dp.id_pengiriman = $1
      ORDER BY dp.id_detail_pengiriman ASC`,
      [idPengiriman]
    );

    const detailMap = new Map();
    for (const row of detailResult.rows) {
      detailMap.set(row.id_detail_pengiriman, row);
    }

    if (items.length !== detailMap.size) {
      await client.query('ROLLBACK');
      return errorResponse(res, {
        statusCode: 400,
        message: `Seluruh item pengiriman (${detailMap.size} item) wajib dikonfirmasi (diterima: ${items.length} item)`,
      });
    }

    // 4. Validasi ketat setiap item konfirmasi
    const seenDetailIds = new Set();
    const normalizedItems = [];

    for (let i = 0; i < items.length; i += 1) {
      const item = items[i] || {};
      const parsedDetailId = parsePositiveInt(item.id_detail_pengiriman);

      if (!parsedDetailId || !detailMap.has(parsedDetailId)) {
        await client.query('ROLLBACK');
        return errorResponse(res, {
          statusCode: 400,
          message: `Item ke-${i + 1}: id_detail_pengiriman (${item.id_detail_pengiriman}) tidak ditemukan pada pengiriman ini`,
        });
      }

      if (seenDetailIds.has(parsedDetailId)) {
        await client.query('ROLLBACK');
        return errorResponse(res, {
          statusCode: 400,
          message: `Terdapat duplikat id_detail_pengiriman (${parsedDetailId}) pada daftar konfirmasi`,
        });
      }
      seenDetailIds.add(parsedDetailId);

      const detailPengiriman = detailMap.get(parsedDetailId);
      const parsedDiterima = parseNonNegativeInt(item.jumlah_diterima);

      if (parsedDiterima === null || parsedDiterima > detailPengiriman.jumlah_dikirim) {
        await client.query('ROLLBACK');
        return errorResponse(res, {
          statusCode: 400,
          message: `jumlah_diterima untuk "${detailPengiriman.nama_bahan}" harus antara 0 sampai ${detailPengiriman.jumlah_dikirim} ${detailPengiriman.satuan}`,
        });
      }

      const cleanedSelisihNote =
        item.catatan_selisih !== undefined &&
        item.catatan_selisih !== null &&
        String(item.catatan_selisih).trim() !== ''
          ? String(item.catatan_selisih).trim()
          : null;

      if (cleanedSelisihNote && cleanedSelisihNote.length > 200) {
        await client.query('ROLLBACK');
        return errorResponse(res, {
          statusCode: 400,
          message: `catatan_selisih untuk "${detailPengiriman.nama_bahan}" maksimal 200 karakter`,
        });
      }

      if (parsedDiterima < detailPengiriman.jumlah_dikirim && !cleanedSelisihNote) {
        await client.query('ROLLBACK');
        return errorResponse(res, {
          statusCode: 400,
          message: `catatan_selisih wajib diisi untuk "${detailPengiriman.nama_bahan}" karena jumlah diterima (${parsedDiterima}) kurang dari jumlah dikirim (${detailPengiriman.jumlah_dikirim})`,
        });
      }

      normalizedItems.push({
        id_detail_pengiriman: parsedDetailId,
        jumlah_dikirim: detailPengiriman.jumlah_dikirim,
        jumlah_diterima: parsedDiterima,
        catatan_selisih: cleanedSelisihNote,
      });
    }

    // 5. Tentukan status konfirmasi & status pengiriman otomatis
    const adaSelisih = normalizedItems.some((it) => it.jumlah_diterima < it.jumlah_dikirim);
    const statusKonfirmasi = adaSelisih ? 'ada_selisih' : 'sesuai';
    const statusPengirimanBaru = adaSelisih ? 'ada_selisih' : 'dikonfirmasi';

    // 6. Insert ke konfirmasi_penerimaan
    const insertKonf = await client.query(
      `INSERT INTO konfirmasi_penerimaan (id_pengiriman, id_koordinator, status_konfirmasi, catatan)
      VALUES ($1, $2, $3, $4)
      RETURNING id_konfirmasi`,
      [idPengiriman, req.user.id_user, statusKonfirmasi, cleanedCatatan]
    );
    const idKonfirmasi = insertKonf.rows[0].id_konfirmasi;

    // 7. Insert semua baris ke detail_konfirmasi
    for (const item of normalizedItems) {
      await client.query(
        `INSERT INTO detail_konfirmasi (id_konfirmasi, id_detail_pengiriman, jumlah_diterima, catatan_selisih)
        VALUES ($1, $2, $3, $4)`,
        [idKonfirmasi, item.id_detail_pengiriman, item.jumlah_diterima, item.catatan_selisih]
      );
    }

    // 8. Update status pengiriman
    await client.query(
      `UPDATE pengiriman
      SET status = $1
      WHERE id_pengiriman = $2`,
      [statusPengirimanBaru, idPengiriman]
    );

    // 9. Jika semua sesuai dan terkait permintaan, update status permintaan menjadi 'terpenuhi'
    //    Jika ada_selisih, status permintaan tetap 'diproses'
    if (!adaSelisih && pengiriman.id_permintaan !== null) {
      await client.query(
        `UPDATE permintaan_posko
        SET status = 'terpenuhi'
        WHERE id_permintaan = $1`,
        [pengiriman.id_permintaan]
      );
    }

    // 10. Catat log aktivitas
    await catatLog(client, {
      id_user: req.user.id_user,
      aksi: 'KONFIRMASI',
      nama_tabel: 'konfirmasi_penerimaan',
      id_record: idKonfirmasi,
      keterangan: `Konfirmasi pengiriman #${idPengiriman} di "${pengiriman.nama_posko}" dengan status '${statusKonfirmasi}'`,
    });

    const dataLengkap = await getPengirimanLengkapById(client, idPengiriman);

    await client.query('COMMIT');

    return successResponse(res, {
      statusCode: 201,
      message: adaSelisih
        ? 'Penerimaan dikonfirmasi dengan catatan selisih (status: ada_selisih)'
        : 'Penerimaan berhasil dikonfirmasi sesuai (status: dikonfirmasi)',
      data: dataLengkap,
    });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});

    if (err.code === '23505') {
      return errorResponse(res, {
        statusCode: 409,
        message: 'Pengiriman ini sudah pernah dikonfirmasi sebelumnya',
      });
    }

    return next(err);
  } finally {
    client.release();
  }
}

module.exports = {
  getAllPengiriman,
  getPengirimanById,
  createPengiriman,
  cancelPengiriman,
  mulaiPengiriman,
  uploadBuktiPengiriman,
  tandaiTerkirim,
  konfirmasiPenerimaan,
};
