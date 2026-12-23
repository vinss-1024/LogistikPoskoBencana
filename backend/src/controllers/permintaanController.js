const { pool } = require('../config/db');
const { successResponse, errorResponse } = require('../utils/response');
const { catatLog } = require('../utils/logger');

const ALLOWED_STATUS_PERMINTAAN = ['menunggu', 'diproses', 'terpenuhi', 'dibatalkan'];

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

// Helper mengambil detail 1 permintaan lengkap dengan daftar items
async function getPermintaanLengkapById(executor, idPermintaan) {
  const headerResult = await executor.query(
    `SELECT
      pp.id_permintaan,
      pp.id_posko,
      p.nama_posko,
      p.desa_kecamatan,
      p.id_koordinator,
      pp.id_user,
      u.nama AS nama_pengaju,
      pp.tanggal_permintaan,
      pp.status,
      pp.catatan
    FROM permintaan_posko pp
    JOIN posko p ON p.id_posko = pp.id_posko
    JOIN users u ON u.id_user = pp.id_user
    WHERE pp.id_permintaan = $1`,
    [idPermintaan]
  );

  if (headerResult.rows.length === 0) {
    return null;
  }

  const itemsResult = await executor.query(
    `SELECT
      dp.id_detail_permintaan,
      dp.id_permintaan,
      dp.id_bahan,
      b.nama_bahan,
      b.satuan,
      dp.jumlah_diminta
    FROM detail_permintaan dp
    JOIN bahan_bantuan b ON b.id_bahan = dp.id_bahan
    WHERE dp.id_permintaan = $1
    ORDER BY dp.id_detail_permintaan ASC`,
    [idPermintaan]
  );

  return {
    ...headerResult.rows[0],
    items: itemsResult.rows,
  };
}

// GET /api/permintaan (Admin & Koordinator)
// Query opsional: ?status=, ?id_posko=
async function getAllPermintaan(req, res, next) {
  try {
    const { status, id_posko } = req.query;
    const conditions = [];
    const params = [];

    // Koordinator hanya melihat permintaan untuk posko miliknya
    if (req.user.nama_role === 'koordinator') {
      params.push(req.user.id_user);
      conditions.push(`p.id_koordinator = $${params.length}`);
    }

    if (status !== undefined && String(status).trim() !== '') {
      const normalizedStatus = String(status).trim().toLowerCase();
      if (!ALLOWED_STATUS_PERMINTAAN.includes(normalizedStatus)) {
        return errorResponse(res, {
          statusCode: 400,
          message: `Filter status tidak valid. Pilihan: ${ALLOWED_STATUS_PERMINTAAN.join(', ')}`,
        });
      }
      params.push(normalizedStatus);
      conditions.push(`pp.status = $${params.length}`);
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
      conditions.push(`pp.id_posko = $${params.length}`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const headerResult = await pool.query(
      `SELECT
        pp.id_permintaan,
        pp.id_posko,
        p.nama_posko,
        p.desa_kecamatan,
        p.id_koordinator,
        pp.id_user,
        u.nama AS nama_pengaju,
        pp.tanggal_permintaan,
        pp.status,
        pp.catatan
      FROM permintaan_posko pp
      JOIN posko p ON p.id_posko = pp.id_posko
      JOIN users u ON u.id_user = pp.id_user
      ${whereClause}
      ORDER BY pp.id_permintaan DESC`,
      params
    );

    if (headerResult.rows.length === 0) {
      return successResponse(res, {
        statusCode: 200,
        message: 'Berhasil mengambil daftar permintaan posko',
        data: [],
      });
    }

    const permintaanIds = headerResult.rows.map((row) => row.id_permintaan);

    const itemsResult = await pool.query(
      `SELECT
        dp.id_detail_permintaan,
        dp.id_permintaan,
        dp.id_bahan,
        b.nama_bahan,
        b.satuan,
        dp.jumlah_diminta
      FROM detail_permintaan dp
      JOIN bahan_bantuan b ON b.id_bahan = dp.id_bahan
      WHERE dp.id_permintaan = ANY($1::int[])
      ORDER BY dp.id_detail_permintaan ASC`,
      [permintaanIds]
    );

    const itemsByPermintaan = new Map();
    for (const item of itemsResult.rows) {
      if (!itemsByPermintaan.has(item.id_permintaan)) {
        itemsByPermintaan.set(item.id_permintaan, []);
      }
      itemsByPermintaan.get(item.id_permintaan).push(item);
    }

    const data = headerResult.rows.map((row) => ({
      ...row,
      items: itemsByPermintaan.get(row.id_permintaan) || [],
    }));

    return successResponse(res, {
      statusCode: 200,
      message: 'Berhasil mengambil daftar permintaan posko',
      data,
    });
  } catch (err) {
    return next(err);
  }
}

// GET /api/permintaan/:id (Admin & Koordinator pemilik)
async function getPermintaanById(req, res, next) {
  try {
    const idPermintaan = parsePositiveInt(req.params.id);
    if (!idPermintaan) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'ID permintaan tidak valid',
      });
    }

    const permintaan = await getPermintaanLengkapById(pool, idPermintaan);
    if (!permintaan) {
      return errorResponse(res, {
        statusCode: 404,
        message: 'Permintaan posko tidak ditemukan',
      });
    }

    if (req.user.nama_role === 'koordinator' && permintaan.id_koordinator !== req.user.id_user) {
      return errorResponse(res, {
        statusCode: 403,
        message: 'Akses ditolak. Anda hanya dapat melihat permintaan untuk posko Anda sendiri',
      });
    }

    return successResponse(res, {
      statusCode: 200,
      message: 'Berhasil mengambil detail permintaan posko',
      data: permintaan,
    });
  } catch (err) {
    return next(err);
  }
}

// POST /api/permintaan (Khusus Koordinator — SQL Transaction)
async function createPermintaan(req, res, next) {
  const client = await pool.connect();
  try {
    const { catatan, items } = req.body || {};

    if (!Array.isArray(items) || items.length === 0) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'Field items wajib berupa array dengan minimal 1 bahan bantuan',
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

    // Validasi struktur items, tidak boleh ada id_bahan duplikat, dan jumlah_diminta > 0
    const normalizedItems = [];
    const seenBahanIds = new Set();

    for (let i = 0; i < items.length; i += 1) {
      const item = items[i] || {};
      const parsedBahanId = parsePositiveInt(item.id_bahan);
      const parsedJumlah = parsePositiveInt(item.jumlah_diminta);

      if (!parsedBahanId) {
        return errorResponse(res, {
          statusCode: 400,
          message: `Item ke-${i + 1}: id_bahan wajib berupa angka positif`,
        });
      }

      if (!parsedJumlah) {
        return errorResponse(res, {
          statusCode: 400,
          message: `Item ke-${i + 1}: jumlah_diminta wajib berupa bilangan bulat > 0`,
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
        jumlah_diminta: parsedJumlah,
      });
    }

    // Cari posko aktif milik koordinator
    const poskoResult = await client.query(
      `SELECT id_posko, nama_posko
      FROM posko
      WHERE id_koordinator = $1 AND status_posko = 'aktif'
      LIMIT 1`,
      [req.user.id_user]
    );

    if (poskoResult.rows.length === 0) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'Anda belum memegang posko aktif sehingga tidak dapat mengajukan permintaan bantuan',
      });
    }

    const poskoAktif = poskoResult.rows[0];

    await client.query('BEGIN');

    // Validasi seluruh id_bahan benar-benar ada di bahan_bantuan
    const bahanIds = normalizedItems.map((it) => it.id_bahan);
    const bahanCheck = await client.query(
      'SELECT id_bahan FROM bahan_bantuan WHERE id_bahan = ANY($1::int[])',
      [bahanIds]
    );
    const existingBahanSet = new Set(bahanCheck.rows.map((r) => r.id_bahan));
    const missingBahanIds = bahanIds.filter((id) => !existingBahanSet.has(id));

    if (missingBahanIds.length > 0) {
      await client.query('ROLLBACK');
      return errorResponse(res, {
        statusCode: 400,
        message: `Bahan bantuan dengan id_bahan [${missingBahanIds.join(', ')}] tidak ditemukan`,
      });
    }

    // 1. Insert ke permintaan_posko
    const insertHeader = await client.query(
      `INSERT INTO permintaan_posko (id_posko, id_user, status, catatan)
      VALUES ($1, $2, 'menunggu', $3)
      RETURNING id_permintaan`,
      [poskoAktif.id_posko, req.user.id_user, cleanedCatatan]
    );

    const idPermintaan = insertHeader.rows[0].id_permintaan;

    // 2. Insert semua item ke detail_permintaan
    for (const item of normalizedItems) {
      await client.query(
        `INSERT INTO detail_permintaan (id_permintaan, id_bahan, jumlah_diminta)
        VALUES ($1, $2, $3)`,
        [idPermintaan, item.id_bahan, item.jumlah_diminta]
      );
    }

    // 3. Catat log aktivitas
    await catatLog(client, {
      id_user: req.user.id_user,
      aksi: 'CREATE',
      nama_tabel: 'permintaan_posko',
      id_record: idPermintaan,
      keterangan: `Mengajukan permintaan #${idPermintaan} untuk "${poskoAktif.nama_posko}" (${normalizedItems.length} jenis bahan)`,
    });

    const dataLengkap = await getPermintaanLengkapById(client, idPermintaan);

    await client.query('COMMIT');

    return successResponse(res, {
      statusCode: 201,
      message: 'Permintaan bantuan posko berhasil diajukan',
      data: dataLengkap,
    });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    return next(err);
  } finally {
    client.release();
  }
}

// PATCH /api/permintaan/:id/batal (Koordinator pemilik atau Admin)
async function cancelPermintaan(req, res, next) {
  const client = await pool.connect();
  try {
    const idPermintaan = parsePositiveInt(req.params.id);
    if (!idPermintaan) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'ID permintaan tidak valid',
      });
    }

    await client.query('BEGIN');

    const checkResult = await client.query(
      `SELECT pp.id_permintaan, pp.id_posko, pp.status, p.id_koordinator, p.nama_posko
      FROM permintaan_posko pp
      JOIN posko p ON p.id_posko = pp.id_posko
      WHERE pp.id_permintaan = $1
      FOR UPDATE OF pp`,
      [idPermintaan]
    );

    if (checkResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return errorResponse(res, {
        statusCode: 404,
        message: 'Permintaan posko tidak ditemukan',
      });
    }

    const permintaan = checkResult.rows[0];

    if (req.user.nama_role === 'koordinator' && permintaan.id_koordinator !== req.user.id_user) {
      await client.query('ROLLBACK');
      return errorResponse(res, {
        statusCode: 403,
        message: 'Akses ditolak. Anda hanya dapat membatalkan permintaan milik posko Anda sendiri',
      });
    }

    if (permintaan.status !== 'menunggu') {
      await client.query('ROLLBACK');
      return errorResponse(res, {
        statusCode: 400,
        message: `Permintaan tidak dapat dibatalkan karena status saat ini adalah '${permintaan.status}'. Hanya permintaan berstatus 'menunggu' yang bisa dibatalkan`,
      });
    }

    await client.query(
      `UPDATE permintaan_posko
      SET status = 'dibatalkan'
      WHERE id_permintaan = $1`,
      [idPermintaan]
    );

    await catatLog(client, {
      id_user: req.user.id_user,
      aksi: 'CANCEL',
      nama_tabel: 'permintaan_posko',
      id_record: idPermintaan,
      keterangan: `Membatalkan permintaan #${idPermintaan} untuk "${permintaan.nama_posko}"`,
    });

    const dataLengkap = await getPermintaanLengkapById(client, idPermintaan);

    await client.query('COMMIT');

    return successResponse(res, {
      statusCode: 200,
      message: 'Permintaan posko berhasil dibatalkan',
      data: dataLengkap,
    });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    return next(err);
  } finally {
    client.release();
  }
}

module.exports = {
  getAllPermintaan,
  getPermintaanById,
  createPermintaan,
  cancelPermintaan,
};
