const { pool } = require('../config/db');
const { successResponse, errorResponse } = require('../utils/response');
const { catatLog } = require('../utils/logger');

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

function parseSignedInt(value) {
  if (typeof value === 'number') {
    return Number.isInteger(value) ? value : null;
  }
  if (typeof value === 'string' && /^-?\d+$/.test(value.trim())) {
    const parsed = Number(value.trim());
    return Number.isSafeInteger(parsed) ? parsed : null;
  }
  return null;
}

// Helper query untuk mengambil 1 bahan lengkap (JOIN kategori_bantuan & stok_gudang)
async function getBahanLengkapById(executor, idBahan) {
  const result = await executor.query(
    `SELECT
      b.id_bahan,
      b.id_kategori,
      k.nama_kategori,
      b.nama_bahan,
      b.satuan,
      b.keterangan,
      s.id_stok,
      COALESCE(s.jumlah_tersedia, 0) AS jumlah_tersedia,
      s.lokasi_gudang,
      s.updated_at
    FROM bahan_bantuan b
    JOIN kategori_bantuan k ON k.id_kategori = b.id_kategori
    LEFT JOIN stok_gudang s ON s.id_bahan = b.id_bahan
    WHERE b.id_bahan = $1`,
    [idBahan]
  );

  return result.rows[0] || null;
}

// GET /api/bahan (semua role login: admin, pengirim, koordinator)
// Query opsional: ?id_kategori=, ?search=
async function getAllBahan(req, res, next) {
  try {
    const { id_kategori, search } = req.query;
    const conditions = [];
    const params = [];

    if (id_kategori !== undefined && String(id_kategori).trim() !== '') {
      const parsedKategoriId = parsePositiveInt(id_kategori);
      if (!parsedKategoriId) {
        return errorResponse(res, {
          statusCode: 400,
          message: 'Filter id_kategori harus berupa angka positif',
        });
      }
      params.push(parsedKategoriId);
      conditions.push(`b.id_kategori = $${params.length}`);
    }

    if (search !== undefined && String(search).trim() !== '') {
      params.push(`%${String(search).trim()}%`);
      conditions.push(
        `(b.nama_bahan ILIKE $${params.length} OR b.satuan ILIKE $${params.length} OR COALESCE(b.keterangan, '') ILIKE $${params.length} OR k.nama_kategori ILIKE $${params.length})`
      );
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const result = await pool.query(
      `SELECT
        b.id_bahan,
        b.id_kategori,
        k.nama_kategori,
        b.nama_bahan,
        b.satuan,
        b.keterangan,
        s.id_stok,
        COALESCE(s.jumlah_tersedia, 0) AS jumlah_tersedia,
        s.lokasi_gudang,
        s.updated_at
      FROM bahan_bantuan b
      JOIN kategori_bantuan k ON k.id_kategori = b.id_kategori
      LEFT JOIN stok_gudang s ON s.id_bahan = b.id_bahan
      ${whereClause}
      ORDER BY b.id_bahan ASC`,
      params
    );

    return successResponse(res, {
      statusCode: 200,
      message: 'Berhasil mengambil daftar bahan bantuan dan stok gudang',
      data: result.rows,
    });
  } catch (err) {
    return next(err);
  }
}

// GET /api/bahan/:id (semua role login: admin, pengirim, koordinator)
async function getBahanById(req, res, next) {
  try {
    const idBahan = parsePositiveInt(req.params.id);
    if (!idBahan) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'ID bahan tidak valid',
      });
    }

    const bahan = await getBahanLengkapById(pool, idBahan);
    if (!bahan) {
      return errorResponse(res, {
        statusCode: 404,
        message: 'Bahan bantuan tidak ditemukan',
      });
    }

    return successResponse(res, {
      statusCode: 200,
      message: 'Berhasil mengambil detail bahan bantuan',
      data: bahan,
    });
  } catch (err) {
    return next(err);
  }
}

// POST /api/bahan (Admin — OPSI A, SQL Transaction: bahan_bantuan + stok_gudang)
async function createBahan(req, res, next) {
  const client = await pool.connect();
  try {
    const {
      id_kategori,
      nama_bahan,
      satuan,
      keterangan,
      jumlah_tersedia = 0,
      lokasi_gudang,
    } = req.body || {};

    const parsedKategoriId = parsePositiveInt(id_kategori);
    if (!parsedKategoriId) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'id_kategori wajib diisi dengan angka valid',
      });
    }

    if (!nama_bahan || typeof nama_bahan !== 'string' || !nama_bahan.trim()) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'nama_bahan wajib diisi',
      });
    }

    if (!satuan || typeof satuan !== 'string' || !satuan.trim()) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'satuan wajib diisi',
      });
    }

    const parsedJumlah = parseNonNegativeInt(jumlah_tersedia);
    if (parsedJumlah === null) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'jumlah_tersedia harus berupa bilangan bulat >= 0',
      });
    }

    const cleanedNama = nama_bahan.trim();
    const cleanedSatuan = satuan.trim();
    const cleanedKeterangan =
      keterangan !== undefined && keterangan !== null && String(keterangan).trim() !== ''
        ? String(keterangan).trim()
        : null;
    const cleanedLokasi =
      lokasi_gudang !== undefined && lokasi_gudang !== null && String(lokasi_gudang).trim() !== ''
        ? String(lokasi_gudang).trim()
        : 'Gudang Utama';

    if (cleanedNama.length > 100) {
      return errorResponse(res, { statusCode: 400, message: 'nama_bahan maksimal 100 karakter' });
    }
    if (cleanedSatuan.length > 20) {
      return errorResponse(res, { statusCode: 400, message: 'satuan maksimal 20 karakter' });
    }
    if (cleanedLokasi.length > 100) {
      return errorResponse(res, { statusCode: 400, message: 'lokasi_gudang maksimal 100 karakter' });
    }

    // Pastikan kategori ada
    const kategoriCheck = await client.query(
      'SELECT id_kategori, nama_kategori FROM kategori_bantuan WHERE id_kategori = $1',
      [parsedKategoriId]
    );
    if (kategoriCheck.rows.length === 0) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'Kategori bantuan dengan id_kategori tersebut tidak ditemukan',
      });
    }

    await client.query('BEGIN');

    // 1. Insert ke bahan_bantuan
    const bahanResult = await client.query(
      `INSERT INTO bahan_bantuan (id_kategori, nama_bahan, satuan, keterangan)
      VALUES ($1, $2, $3, $4)
      RETURNING id_bahan, id_kategori, nama_bahan, satuan, keterangan`,
      [parsedKategoriId, cleanedNama, cleanedSatuan, cleanedKeterangan]
    );

    const newBahan = bahanResult.rows[0];

    // 2. Otomatis insert stok awal ke stok_gudang
    await client.query(
      `INSERT INTO stok_gudang (id_bahan, jumlah_tersedia, lokasi_gudang)
      VALUES ($1, $2, $3)
      RETURNING id_stok, id_bahan, jumlah_tersedia, lokasi_gudang, updated_at`,
      [newBahan.id_bahan, parsedJumlah, cleanedLokasi]
    );

    // 3. Catat log aktivitas menggunakan client transaksi yang sama
    await catatLog(client, {
      id_user: req.user.id_user,
      aksi: 'CREATE',
      nama_tabel: 'bahan_bantuan',
      id_record: newBahan.id_bahan,
      keterangan: `Menambahkan bahan "${cleanedNama}" (${cleanedSatuan}) dengan stok awal ${parsedJumlah} di ${cleanedLokasi}`,
    });

    const dataLengkap = await getBahanLengkapById(client, newBahan.id_bahan);

    await client.query('COMMIT');

    return successResponse(res, {
      statusCode: 201,
      message: 'Bahan bantuan dan stok awal berhasil ditambahkan',
      data: dataLengkap,
    });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});

    if (err.code === '23505') {
      return errorResponse(res, {
        statusCode: 409,
        message: 'Bahan bantuan dengan kombinasi nama_bahan dan satuan tersebut sudah ada',
      });
    }

    if (err.code === '23503') {
      return errorResponse(res, {
        statusCode: 400,
        message: 'id_kategori tidak valid',
      });
    }

    return next(err);
  } finally {
    client.release();
  }
}

// PUT /api/bahan/:id (Admin — SQL Transaction: update bahan_bantuan + opsional stok_gudang)
async function updateBahan(req, res, next) {
  const client = await pool.connect();
  try {
    const idBahan = parsePositiveInt(req.params.id);
    if (!idBahan) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'ID bahan tidak valid',
      });
    }

    const {
      id_kategori,
      nama_bahan,
      satuan,
      keterangan,
      jumlah_tersedia,
      lokasi_gudang,
    } = req.body || {};

    const parsedKategoriId = parsePositiveInt(id_kategori);
    if (!parsedKategoriId) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'id_kategori wajib diisi dengan angka valid',
      });
    }

    if (!nama_bahan || typeof nama_bahan !== 'string' || !nama_bahan.trim()) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'nama_bahan wajib diisi',
      });
    }

    if (!satuan || typeof satuan !== 'string' || !satuan.trim()) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'satuan wajib diisi',
      });
    }

    const cleanedNama = nama_bahan.trim();
    const cleanedSatuan = satuan.trim();
    const cleanedKeterangan =
      keterangan !== undefined && keterangan !== null && String(keterangan).trim() !== ''
        ? String(keterangan).trim()
        : null;

    if (cleanedNama.length > 100) {
      return errorResponse(res, { statusCode: 400, message: 'nama_bahan maksimal 100 karakter' });
    }
    if (cleanedSatuan.length > 20) {
      return errorResponse(res, { statusCode: 400, message: 'satuan maksimal 20 karakter' });
    }

    const hasJumlah = jumlah_tersedia !== undefined;
    const hasLokasi = lokasi_gudang !== undefined;

    let parsedJumlah = null;
    if (hasJumlah) {
      parsedJumlah = parseNonNegativeInt(jumlah_tersedia);
      if (parsedJumlah === null) {
        return errorResponse(res, {
          statusCode: 400,
          message: 'jumlah_tersedia harus berupa bilangan bulat >= 0',
        });
      }
    }

    let cleanedLokasi = null;
    if (hasLokasi) {
      if (typeof lokasi_gudang !== 'string' || !lokasi_gudang.trim()) {
        return errorResponse(res, {
          statusCode: 400,
          message: 'lokasi_gudang tidak boleh kosong',
        });
      }
      cleanedLokasi = lokasi_gudang.trim();
      if (cleanedLokasi.length > 100) {
        return errorResponse(res, { statusCode: 400, message: 'lokasi_gudang maksimal 100 karakter' });
      }
    }

    // Cek keberadaan kategori
    const kategoriCheck = await client.query(
      'SELECT id_kategori FROM kategori_bantuan WHERE id_kategori = $1',
      [parsedKategoriId]
    );
    if (kategoriCheck.rows.length === 0) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'Kategori bantuan dengan id_kategori tersebut tidak ditemukan',
      });
    }

    await client.query('BEGIN');

    const existingBahan = await client.query(
      'SELECT id_bahan FROM bahan_bantuan WHERE id_bahan = $1 FOR UPDATE',
      [idBahan]
    );
    if (existingBahan.rows.length === 0) {
      await client.query('ROLLBACK');
      return errorResponse(res, {
        statusCode: 404,
        message: 'Bahan bantuan tidak ditemukan',
      });
    }

    // 1. Update bahan_bantuan
    await client.query(
      `UPDATE bahan_bantuan
      SET id_kategori = $1, nama_bahan = $2, satuan = $3, keterangan = $4
      WHERE id_bahan = $5`,
      [parsedKategoriId, cleanedNama, cleanedSatuan, cleanedKeterangan, idBahan]
    );

    // 2. Perbarui stok_gudang jika jumlah_tersedia atau lokasi_gudang dikirim
    if (hasJumlah || hasLokasi) {
      const existingStok = await client.query(
        'SELECT id_stok, jumlah_tersedia, lokasi_gudang FROM stok_gudang WHERE id_bahan = $1 FOR UPDATE',
        [idBahan]
      );

      if (existingStok.rows.length === 0) {
        await client.query(
          `INSERT INTO stok_gudang (id_bahan, jumlah_tersedia, lokasi_gudang, updated_at)
          VALUES ($1, $2, $3, CURRENT_TIMESTAMP)`,
          [idBahan, hasJumlah ? parsedJumlah : 0, hasLokasi ? cleanedLokasi : 'Gudang Utama']
        );
      } else {
        const currentStok = existingStok.rows[0];
        const nextJumlah = hasJumlah ? parsedJumlah : currentStok.jumlah_tersedia;
        const nextLokasi = hasLokasi ? cleanedLokasi : currentStok.lokasi_gudang;

        await client.query(
          `UPDATE stok_gudang
          SET jumlah_tersedia = $1, lokasi_gudang = $2, updated_at = CURRENT_TIMESTAMP
          WHERE id_bahan = $3`,
          [nextJumlah, nextLokasi, idBahan]
        );
      }
    }

    // 3. Catat log aktivitas
    await catatLog(client, {
      id_user: req.user.id_user,
      aksi: 'UPDATE',
      nama_tabel: 'bahan_bantuan',
      id_record: idBahan,
      keterangan: `Memperbarui bahan "${cleanedNama}" (${cleanedSatuan})${hasJumlah || hasLokasi ? ' beserta data stok gudang' : ''}`,
    });

    const dataLengkap = await getBahanLengkapById(client, idBahan);

    await client.query('COMMIT');

    return successResponse(res, {
      statusCode: 200,
      message: 'Data bahan bantuan berhasil diperbarui',
      data: dataLengkap,
    });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});

    if (err.code === '23505') {
      return errorResponse(res, {
        statusCode: 409,
        message: 'Bahan bantuan dengan kombinasi nama_bahan dan satuan tersebut sudah ada',
      });
    }

    if (err.code === '23503') {
      return errorResponse(res, {
        statusCode: 400,
        message: 'id_kategori tidak valid',
      });
    }

    return next(err);
  } finally {
    client.release();
  }
}

// PATCH /api/stok/:id_bahan (Admin)
// Mendukung set langsung (`jumlah_tersedia`) ATAU mode penyesuaian (`penyesuaian`, misal +50 atau -10),
// serta opsional `lokasi_gudang`. Hasil akhir stok wajib >= 0.
async function updateStok(req, res, next) {
  const client = await pool.connect();
  try {
    const idBahan = parsePositiveInt(req.params.id_bahan);
    if (!idBahan) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'ID bahan tidak valid',
      });
    }

    const { jumlah_tersedia, penyesuaian, lokasi_gudang } = req.body || {};
    const hasJumlah = jumlah_tersedia !== undefined;
    const hasPenyesuaian = penyesuaian !== undefined;
    const hasLokasi = lokasi_gudang !== undefined;

    if (!hasJumlah && !hasPenyesuaian && !hasLokasi) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'Kirim minimal salah satu field: jumlah_tersedia, penyesuaian, atau lokasi_gudang',
      });
    }

    if (hasJumlah && hasPenyesuaian) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'Gunakan salah satu saja: jumlah_tersedia (set langsung) atau penyesuaian (tambah/kurang)',
      });
    }

    let parsedJumlah = null;
    if (hasJumlah) {
      parsedJumlah = parseNonNegativeInt(jumlah_tersedia);
      if (parsedJumlah === null) {
        return errorResponse(res, {
          statusCode: 400,
          message: 'jumlah_tersedia harus berupa bilangan bulat >= 0',
        });
      }
    }

    let parsedPenyesuaian = null;
    if (hasPenyesuaian) {
      parsedPenyesuaian = parseSignedInt(penyesuaian);
      if (parsedPenyesuaian === null) {
        return errorResponse(res, {
          statusCode: 400,
          message: 'penyesuaian harus berupa bilangan bulat (positif untuk tambah, negatif untuk kurang)',
        });
      }
    }

    let cleanedLokasi = null;
    if (hasLokasi) {
      if (typeof lokasi_gudang !== 'string' || !lokasi_gudang.trim()) {
        return errorResponse(res, {
          statusCode: 400,
          message: 'lokasi_gudang tidak boleh kosong',
        });
      }
      cleanedLokasi = lokasi_gudang.trim();
      if (cleanedLokasi.length > 100) {
        return errorResponse(res, { statusCode: 400, message: 'lokasi_gudang maksimal 100 karakter' });
      }
    }

    await client.query('BEGIN');

    const stokResult = await client.query(
      `SELECT
        s.id_stok,
        s.id_bahan,
        s.jumlah_tersedia,
        s.lokasi_gudang,
        b.nama_bahan,
        b.satuan
      FROM stok_gudang s
      JOIN bahan_bantuan b ON b.id_bahan = s.id_bahan
      WHERE s.id_bahan = $1
      FOR UPDATE OF s`,
      [idBahan]
    );

    if (stokResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return errorResponse(res, {
        statusCode: 404,
        message: 'Data stok gudang untuk bahan tersebut tidak ditemukan',
      });
    }

    const currentStok = stokResult.rows[0];
    let nextJumlah = currentStok.jumlah_tersedia;

    if (hasJumlah) {
      nextJumlah = parsedJumlah;
    } else if (hasPenyesuaian) {
      nextJumlah = currentStok.jumlah_tersedia + parsedPenyesuaian;
      if (nextJumlah < 0) {
        await client.query('ROLLBACK');
        return errorResponse(res, {
          statusCode: 400,
          message: `Stok akhir tidak boleh kurang dari 0 (stok saat ini: ${currentStok.jumlah_tersedia}, penyesuaian: ${parsedPenyesuaian})`,
        });
      }
    }

    const nextLokasi = hasLokasi ? cleanedLokasi : currentStok.lokasi_gudang;

    const updateResult = await client.query(
      `UPDATE stok_gudang
      SET jumlah_tersedia = $1,
          lokasi_gudang = $2,
          updated_at = CURRENT_TIMESTAMP
      WHERE id_bahan = $3
      RETURNING id_stok, id_bahan, jumlah_tersedia, lokasi_gudang, updated_at`,
      [nextJumlah, nextLokasi, idBahan]
    );

    const updatedStok = {
      ...updateResult.rows[0],
      nama_bahan: currentStok.nama_bahan,
      satuan: currentStok.satuan,
    };

    const detailPerubahan = hasPenyesuaian
      ? `penyesuaian ${parsedPenyesuaian >= 0 ? `+${parsedPenyesuaian}` : parsedPenyesuaian} (${currentStok.jumlah_tersedia} -> ${nextJumlah})`
      : `stok ${currentStok.jumlah_tersedia} -> ${nextJumlah}`;

    await catatLog(client, {
      id_user: req.user.id_user,
      aksi: 'UPDATE_STOK',
      nama_tabel: 'stok_gudang',
      id_record: updatedStok.id_stok,
      keterangan: `Memperbarui stok "${currentStok.nama_bahan}": ${detailPerubahan}, lokasi: ${nextLokasi}`,
    });

    await client.query('COMMIT');

    return successResponse(res, {
      statusCode: 200,
      message: 'Stok gudang berhasil diperbarui',
      data: updatedStok,
    });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    return next(err);
  } finally {
    client.release();
  }
}

module.exports = {
  getAllBahan,
  getBahanById,
  createBahan,
  updateBahan,
  updateStok,
};
