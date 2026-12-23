const { pool } = require('../config/db');
const { successResponse, errorResponse } = require('../utils/response');
const { catatLog } = require('../utils/logger');

const ALLOWED_STATUS_POSKO = ['aktif', 'ditutup'];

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

// Helper validasi apakah id_koordinator adalah user ber-role 'koordinator' yang aktif
async function validateKoordinator(executor, idKoordinator) {
  const result = await executor.query(
    `SELECT u.id_user, u.nama, u.no_hp, u.status_aktif, r.nama_role
    FROM users u
    JOIN roles r ON r.id_role = u.id_role
    WHERE u.id_user = $1`,
    [idKoordinator]
  );

  if (result.rows.length === 0) {
    return { error: 'User koordinator dengan id_koordinator tersebut tidak ditemukan', koordinator: null };
  }

  const user = result.rows[0];
  if (user.nama_role !== 'koordinator') {
    return { error: 'User yang dipilih bukan memiliki role koordinator', koordinator: null };
  }

  if (!user.status_aktif) {
    return { error: 'User koordinator tersebut sedang tidak aktif', koordinator: null };
  }

  return { error: null, koordinator: user };
}

// GET /api/posko (Admin & Koordinator)
// Query opsional: ?status=aktif|ditutup, ?search=
async function getAllPosko(req, res, next) {
  try {
    const { status, search } = req.query;
    const conditions = [];
    const params = [];

    // Koordinator hanya boleh melihat posko miliknya sendiri
    if (req.user.nama_role === 'koordinator') {
      params.push(req.user.id_user);
      conditions.push(`p.id_koordinator = $${params.length}`);
    }

    if (status !== undefined && String(status).trim() !== '') {
      const normalizedStatus = String(status).trim().toLowerCase();
      if (!ALLOWED_STATUS_POSKO.includes(normalizedStatus)) {
        return errorResponse(res, {
          statusCode: 400,
          message: `Filter status tidak valid. Pilihan yang tersedia: ${ALLOWED_STATUS_POSKO.join(', ')}`,
        });
      }
      params.push(normalizedStatus);
      conditions.push(`p.status_posko = $${params.length}`);
    }

    if (search !== undefined && String(search).trim() !== '') {
      params.push(`%${String(search).trim()}%`);
      conditions.push(
        `(p.nama_posko ILIKE $${params.length} OR COALESCE(p.desa_kecamatan, '') ILIKE $${params.length} OR COALESCE(p.alamat, '') ILIKE $${params.length})`
      );
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const result = await pool.query(
      `SELECT
        p.id_posko,
        p.nama_posko,
        p.alamat,
        p.desa_kecamatan,
        p.latitude,
        p.longitude,
        p.jumlah_pengungsi,
        p.id_koordinator,
        u.nama AS nama_koordinator,
        u.no_hp AS no_hp_koordinator,
        p.status_posko,
        p.created_at
      FROM posko p
      JOIN users u ON u.id_user = p.id_koordinator
      ${whereClause}
      ORDER BY p.id_posko ASC`,
      params
    );

    return successResponse(res, {
      statusCode: 200,
      message: 'Berhasil mengambil daftar posko',
      data: result.rows,
    });
  } catch (err) {
    return next(err);
  }
}

// GET /api/posko/:id (Admin & Koordinator)
async function getPoskoById(req, res, next) {
  try {
    const idPosko = parsePositiveInt(req.params.id);
    if (!idPosko) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'ID posko tidak valid',
      });
    }

    const result = await pool.query(
      `SELECT
        p.id_posko,
        p.nama_posko,
        p.alamat,
        p.desa_kecamatan,
        p.latitude,
        p.longitude,
        p.jumlah_pengungsi,
        p.id_koordinator,
        u.nama AS nama_koordinator,
        u.no_hp AS no_hp_koordinator,
        p.status_posko,
        p.created_at
      FROM posko p
      JOIN users u ON u.id_user = p.id_koordinator
      WHERE p.id_posko = $1`,
      [idPosko]
    );

    if (result.rows.length === 0) {
      return errorResponse(res, {
        statusCode: 404,
        message: 'Posko tidak ditemukan',
      });
    }

    const posko = result.rows[0];

    // Koordinator hanya boleh mengakses posko miliknya
    if (req.user.nama_role === 'koordinator' && posko.id_koordinator !== req.user.id_user) {
      return errorResponse(res, {
        statusCode: 403,
        message: 'Akses ditolak. Anda hanya dapat mengakses data posko yang Anda koordinasikan',
      });
    }

    return successResponse(res, {
      statusCode: 200,
      message: 'Berhasil mengambil detail posko',
      data: posko,
    });
  } catch (err) {
    return next(err);
  }
}

// POST /api/posko (Admin)
async function createPosko(req, res, next) {
  const client = await pool.connect();
  try {
    const {
      nama_posko,
      alamat,
      desa_kecamatan,
      latitude,
      longitude,
      jumlah_pengungsi = 0,
      id_koordinator,
    } = req.body || {};

    if (!nama_posko || typeof nama_posko !== 'string' || !nama_posko.trim()) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'nama_posko wajib diisi',
      });
    }

    const parsedPengungsi = parseNonNegativeInt(jumlah_pengungsi);
    if (parsedPengungsi === null) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'jumlah_pengungsi harus berupa bilangan bulat >= 0',
      });
    }

    const parsedLat = parseOptionalCoordinate(latitude, -90, 90, 'latitude');
    if (parsedLat.error) {
      return errorResponse(res, { statusCode: 400, message: parsedLat.error });
    }

    const parsedLng = parseOptionalCoordinate(longitude, -180, 180, 'longitude');
    if (parsedLng.error) {
      return errorResponse(res, { statusCode: 400, message: parsedLng.error });
    }

    const parsedKoordinatorId = parsePositiveInt(id_koordinator);
    if (!parsedKoordinatorId) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'id_koordinator wajib diisi dengan ID user koordinator yang valid',
      });
    }

    const { error: koordinatorErr, koordinator } = await validateKoordinator(client, parsedKoordinatorId);
    if (koordinatorErr) {
      return errorResponse(res, {
        statusCode: 400,
        message: koordinatorErr,
      });
    }

    const cleanedAlamat =
      alamat !== undefined && alamat !== null && String(alamat).trim() !== ''
        ? String(alamat).trim()
        : null;
    const cleanedDesa =
      desa_kecamatan !== undefined && desa_kecamatan !== null && String(desa_kecamatan).trim() !== ''
        ? String(desa_kecamatan).trim()
        : null;

    await client.query('BEGIN');

    const insertResult = await client.query(
      `INSERT INTO posko (
        nama_posko, alamat, desa_kecamatan, latitude, longitude, jumlah_pengungsi, id_koordinator, status_posko
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, 'aktif')
      RETURNING id_posko, nama_posko, alamat, desa_kecamatan, latitude, longitude, jumlah_pengungsi, id_koordinator, status_posko, created_at`,
      [
        nama_posko.trim(),
        cleanedAlamat,
        cleanedDesa,
        parsedLat.value,
        parsedLng.value,
        parsedPengungsi,
        parsedKoordinatorId,
      ]
    );

    const newPosko = {
      ...insertResult.rows[0],
      nama_koordinator: koordinator.nama,
      no_hp_koordinator: koordinator.no_hp,
    };

    await catatLog(client, {
      id_user: req.user.id_user,
      aksi: 'CREATE',
      nama_tabel: 'posko',
      id_record: newPosko.id_posko,
      keterangan: `Menambahkan posko "${newPosko.nama_posko}" dengan koordinator ${koordinator.nama}`,
    });

    await client.query('COMMIT');

    return successResponse(res, {
      statusCode: 201,
      message: 'Posko berhasil ditambahkan',
      data: newPosko,
    });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});

    if (err.code === '23505') {
      return errorResponse(res, {
        statusCode: 409,
        message: 'Koordinator tersebut sudah memegang 1 posko aktif. Tutup posko sebelumnya terlebih dahulu atau pilih koordinator lain',
      });
    }

    return next(err);
  } finally {
    client.release();
  }
}

// PUT /api/posko/:id (Admin)
async function updatePosko(req, res, next) {
  const client = await pool.connect();
  try {
    const idPosko = parsePositiveInt(req.params.id);
    if (!idPosko) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'ID posko tidak valid',
      });
    }

    const {
      nama_posko,
      alamat,
      desa_kecamatan,
      latitude,
      longitude,
      jumlah_pengungsi = 0,
      id_koordinator,
    } = req.body || {};

    if (!nama_posko || typeof nama_posko !== 'string' || !nama_posko.trim()) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'nama_posko wajib diisi',
      });
    }

    const parsedPengungsi = parseNonNegativeInt(jumlah_pengungsi);
    if (parsedPengungsi === null) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'jumlah_pengungsi harus berupa bilangan bulat >= 0',
      });
    }

    const parsedLat = parseOptionalCoordinate(latitude, -90, 90, 'latitude');
    if (parsedLat.error) {
      return errorResponse(res, { statusCode: 400, message: parsedLat.error });
    }

    const parsedLng = parseOptionalCoordinate(longitude, -180, 180, 'longitude');
    if (parsedLng.error) {
      return errorResponse(res, { statusCode: 400, message: parsedLng.error });
    }

    const parsedKoordinatorId = parsePositiveInt(id_koordinator);
    if (!parsedKoordinatorId) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'id_koordinator wajib diisi dengan ID user koordinator yang valid',
      });
    }

    const existingResult = await client.query(
      'SELECT id_posko FROM posko WHERE id_posko = $1',
      [idPosko]
    );
    if (existingResult.rows.length === 0) {
      return errorResponse(res, {
        statusCode: 404,
        message: 'Posko tidak ditemukan',
      });
    }

    const { error: koordinatorErr, koordinator } = await validateKoordinator(client, parsedKoordinatorId);
    if (koordinatorErr) {
      return errorResponse(res, {
        statusCode: 400,
        message: koordinatorErr,
      });
    }

    const cleanedAlamat =
      alamat !== undefined && alamat !== null && String(alamat).trim() !== ''
        ? String(alamat).trim()
        : null;
    const cleanedDesa =
      desa_kecamatan !== undefined && desa_kecamatan !== null && String(desa_kecamatan).trim() !== ''
        ? String(desa_kecamatan).trim()
        : null;

    await client.query('BEGIN');

    const updateResult = await client.query(
      `UPDATE posko
      SET nama_posko = $1,
          alamat = $2,
          desa_kecamatan = $3,
          latitude = $4,
          longitude = $5,
          jumlah_pengungsi = $6,
          id_koordinator = $7
      WHERE id_posko = $8
      RETURNING id_posko, nama_posko, alamat, desa_kecamatan, latitude, longitude, jumlah_pengungsi, id_koordinator, status_posko, created_at`,
      [
        nama_posko.trim(),
        cleanedAlamat,
        cleanedDesa,
        parsedLat.value,
        parsedLng.value,
        parsedPengungsi,
        parsedKoordinatorId,
        idPosko,
      ]
    );

    const updatedPosko = {
      ...updateResult.rows[0],
      nama_koordinator: koordinator.nama,
      no_hp_koordinator: koordinator.no_hp,
    };

    await catatLog(client, {
      id_user: req.user.id_user,
      aksi: 'UPDATE',
      nama_tabel: 'posko',
      id_record: updatedPosko.id_posko,
      keterangan: `Memperbarui data posko "${updatedPosko.nama_posko}" (pengungsi: ${updatedPosko.jumlah_pengungsi}, koordinator: ${koordinator.nama})`,
    });

    await client.query('COMMIT');

    return successResponse(res, {
      statusCode: 200,
      message: 'Data posko berhasil diperbarui',
      data: updatedPosko,
    });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});

    if (err.code === '23505') {
      return errorResponse(res, {
        statusCode: 409,
        message: 'Koordinator tersebut sudah memegang 1 posko aktif. Tutup posko sebelumnya terlebih dahulu atau pilih koordinator lain',
      });
    }

    return next(err);
  } finally {
    client.release();
  }
}

// PATCH /api/posko/:id/status (Admin)
async function updatePoskoStatus(req, res, next) {
  const client = await pool.connect();
  try {
    const idPosko = parsePositiveInt(req.params.id);
    if (!idPosko) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'ID posko tidak valid',
      });
    }

    const { status_posko } = req.body || {};
    if (!status_posko || typeof status_posko !== 'string' || !ALLOWED_STATUS_POSKO.includes(status_posko.trim().toLowerCase())) {
      return errorResponse(res, {
        statusCode: 400,
        message: `Field status_posko wajib diisi salah satu dari: ${ALLOWED_STATUS_POSKO.join(', ')}`,
      });
    }

    const normalizedStatus = status_posko.trim().toLowerCase();

    await client.query('BEGIN');

    const existingResult = await client.query(
      'SELECT id_posko, nama_posko, id_koordinator, status_posko FROM posko WHERE id_posko = $1 FOR UPDATE',
      [idPosko]
    );

    if (existingResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return errorResponse(res, {
        statusCode: 404,
        message: 'Posko tidak ditemukan',
      });
    }

    const existingPosko = existingResult.rows[0];

    // Jika mengaktifkan kembali posko, pastikan koordinatornya masih aktif & ber-role koordinator
    if (normalizedStatus === 'aktif') {
      const { error: koordinatorErr } = await validateKoordinator(client, existingPosko.id_koordinator);
      if (koordinatorErr) {
        await client.query('ROLLBACK');
        return errorResponse(res, {
          statusCode: 400,
          message: `Tidak dapat mengaktifkan posko: ${koordinatorErr}`,
        });
      }
    }

    const updateResult = await client.query(
      `UPDATE posko p
      SET status_posko = $1
      FROM users u
      WHERE p.id_posko = $2 AND u.id_user = p.id_koordinator
      RETURNING
        p.id_posko,
        p.nama_posko,
        p.alamat,
        p.desa_kecamatan,
        p.latitude,
        p.longitude,
        p.jumlah_pengungsi,
        p.id_koordinator,
        u.nama AS nama_koordinator,
        u.no_hp AS no_hp_koordinator,
        p.status_posko,
        p.created_at`,
      [normalizedStatus, idPosko]
    );

    const updatedPosko = updateResult.rows[0];

    await catatLog(client, {
      id_user: req.user.id_user,
      aksi: 'UPDATE_STATUS',
      nama_tabel: 'posko',
      id_record: updatedPosko.id_posko,
      keterangan: `Mengubah status posko "${updatedPosko.nama_posko}" menjadi '${normalizedStatus}'`,
    });

    await client.query('COMMIT');

    return successResponse(res, {
      statusCode: 200,
      message: `Status posko berhasil diubah menjadi '${normalizedStatus}'`,
      data: updatedPosko,
    });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});

    if (err.code === '23505') {
      return errorResponse(res, {
        statusCode: 409,
        message: 'Koordinator posko ini sudah memegang 1 posko aktif lain. Tutup posko aktif tersebut terlebih dahulu',
      });
    }

    return next(err);
  } finally {
    client.release();
  }
}

module.exports = {
  getAllPosko,
  getPoskoById,
  createPosko,
  updatePosko,
  updatePoskoStatus,
};
