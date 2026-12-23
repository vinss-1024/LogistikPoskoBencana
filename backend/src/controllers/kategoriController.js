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

// GET /api/kategori (semua role login: admin, pengirim, koordinator)
async function getAllKategori(req, res, next) {
  try {
    const result = await pool.query(
      'SELECT id_kategori, nama_kategori FROM kategori_bantuan ORDER BY id_kategori ASC'
    );

    return successResponse(res, {
      statusCode: 200,
      message: 'Berhasil mengambil daftar kategori bantuan',
      data: result.rows,
    });
  } catch (err) {
    return next(err);
  }
}

// POST /api/kategori (Admin)
async function createKategori(req, res, next) {
  const client = await pool.connect();
  try {
    const { nama_kategori } = req.body || {};

    if (!nama_kategori || typeof nama_kategori !== 'string' || !nama_kategori.trim()) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'nama_kategori wajib diisi',
      });
    }

    const cleanedNama = nama_kategori.trim();
    if (cleanedNama.length > 50) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'nama_kategori maksimal 50 karakter',
      });
    }

    await client.query('BEGIN');

    const insertResult = await client.query(
      `INSERT INTO kategori_bantuan (nama_kategori)
      VALUES ($1)
      RETURNING id_kategori, nama_kategori`,
      [cleanedNama]
    );

    const newKategori = insertResult.rows[0];

    await catatLog(client, {
      id_user: req.user.id_user,
      aksi: 'CREATE',
      nama_tabel: 'kategori_bantuan',
      id_record: newKategori.id_kategori,
      keterangan: `Menambahkan kategori bantuan "${newKategori.nama_kategori}"`,
    });

    await client.query('COMMIT');

    return successResponse(res, {
      statusCode: 201,
      message: 'Kategori bantuan berhasil ditambahkan',
      data: newKategori,
    });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});

    if (err.code === '23505') {
      return errorResponse(res, {
        statusCode: 409,
        message: 'Nama kategori bantuan sudah ada. Gunakan nama lain',
      });
    }

    return next(err);
  } finally {
    client.release();
  }
}

// PUT /api/kategori/:id (Admin)
async function updateKategori(req, res, next) {
  const client = await pool.connect();
  try {
    const idKategori = parsePositiveInt(req.params.id);
    if (!idKategori) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'ID kategori tidak valid',
      });
    }

    const { nama_kategori } = req.body || {};
    if (!nama_kategori || typeof nama_kategori !== 'string' || !nama_kategori.trim()) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'nama_kategori wajib diisi',
      });
    }

    const cleanedNama = nama_kategori.trim();
    if (cleanedNama.length > 50) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'nama_kategori maksimal 50 karakter',
      });
    }

    await client.query('BEGIN');

    const updateResult = await client.query(
      `UPDATE kategori_bantuan
      SET nama_kategori = $1
      WHERE id_kategori = $2
      RETURNING id_kategori, nama_kategori`,
      [cleanedNama, idKategori]
    );

    if (updateResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return errorResponse(res, {
        statusCode: 404,
        message: 'Kategori bantuan tidak ditemukan',
      });
    }

    const updatedKategori = updateResult.rows[0];

    await catatLog(client, {
      id_user: req.user.id_user,
      aksi: 'UPDATE',
      nama_tabel: 'kategori_bantuan',
      id_record: updatedKategori.id_kategori,
      keterangan: `Memperbarui kategori bantuan menjadi "${updatedKategori.nama_kategori}"`,
    });

    await client.query('COMMIT');

    return successResponse(res, {
      statusCode: 200,
      message: 'Kategori bantuan berhasil diperbarui',
      data: updatedKategori,
    });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});

    if (err.code === '23505') {
      return errorResponse(res, {
        statusCode: 409,
        message: 'Nama kategori bantuan sudah digunakan',
      });
    }

    return next(err);
  } finally {
    client.release();
  }
}

// DELETE /api/kategori/:id (Admin)
async function deleteKategori(req, res, next) {
  const client = await pool.connect();
  try {
    const idKategori = parsePositiveInt(req.params.id);
    if (!idKategori) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'ID kategori tidak valid',
      });
    }

    await client.query('BEGIN');

    const deleteResult = await client.query(
      `DELETE FROM kategori_bantuan
      WHERE id_kategori = $1
      RETURNING id_kategori, nama_kategori`,
      [idKategori]
    );

    if (deleteResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return errorResponse(res, {
        statusCode: 404,
        message: 'Kategori bantuan tidak ditemukan',
      });
    }

    const deletedKategori = deleteResult.rows[0];

    await catatLog(client, {
      id_user: req.user.id_user,
      aksi: 'DELETE',
      nama_tabel: 'kategori_bantuan',
      id_record: deletedKategori.id_kategori,
      keterangan: `Menghapus kategori bantuan "${deletedKategori.nama_kategori}"`,
    });

    await client.query('COMMIT');

    return successResponse(res, {
      statusCode: 200,
      message: 'Kategori bantuan berhasil dihapus',
      data: deletedKategori,
    });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});

    if (err.code === '23503') {
      return errorResponse(res, {
        statusCode: 400,
        message: 'Kategori tidak dapat dihapus karena masih digunakan pada data bahan bantuan',
      });
    }

    return next(err);
  } finally {
    client.release();
  }
}

module.exports = {
  getAllKategori,
  createKategori,
  updateKategori,
  deleteKategori,
};
