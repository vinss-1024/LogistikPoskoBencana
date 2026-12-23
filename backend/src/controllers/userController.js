const bcrypt = require('bcrypt');
const { pool } = require('../config/db');
const { successResponse, errorResponse } = require('../utils/response');
const { catatLog } = require('../utils/logger');

const ALLOWED_ROLES = ['admin', 'pengirim', 'koordinator'];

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

// GET /api/roles (Admin)
async function getRoles(req, res, next) {
  try {
    const result = await pool.query(
      'SELECT id_role, nama_role FROM roles ORDER BY id_role ASC'
    );

    return successResponse(res, {
      statusCode: 200,
      message: 'Berhasil mengambil daftar role',
      data: result.rows,
    });
  } catch (err) {
    return next(err);
  }
}

// GET /api/users (Admin)
// Query opsional: ?role=admin|pengirim|koordinator, ?status_aktif=true|false, ?search=
async function getUsers(req, res, next) {
  try {
    const { role, status_aktif, search } = req.query;
    const conditions = [];
    const params = [];

    if (role !== undefined && String(role).trim() !== '') {
      const normalizedRole = String(role).trim().toLowerCase();
      if (!ALLOWED_ROLES.includes(normalizedRole)) {
        return errorResponse(res, {
          statusCode: 400,
          message: `Filter role tidak valid. Pilihan yang tersedia: ${ALLOWED_ROLES.join(', ')}`,
        });
      }
      params.push(normalizedRole);
      conditions.push(`r.nama_role = $${params.length}`);
    }

    if (status_aktif !== undefined && String(status_aktif).trim() !== '') {
      const normalizedStatus = String(status_aktif).trim().toLowerCase();
      if (normalizedStatus !== 'true' && normalizedStatus !== 'false') {
        return errorResponse(res, {
          statusCode: 400,
          message: 'Filter status_aktif harus bernilai true atau false',
        });
      }
      params.push(normalizedStatus === 'true');
      conditions.push(`u.status_aktif = $${params.length}`);
    }

    if (search !== undefined && String(search).trim() !== '') {
      params.push(`%${String(search).trim()}%`);
      conditions.push(`(u.nama ILIKE $${params.length} OR u.email ILIKE $${params.length})`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const result = await pool.query(
      `SELECT
        u.id_user,
        u.id_role,
        r.nama_role,
        u.nama,
        u.email,
        u.no_hp,
        u.status_aktif,
        u.created_at
      FROM users u
      JOIN roles r ON r.id_role = u.id_role
      ${whereClause}
      ORDER BY u.id_user ASC`,
      params
    );

    return successResponse(res, {
      statusCode: 200,
      message: 'Berhasil mengambil daftar user',
      data: result.rows,
    });
  } catch (err) {
    return next(err);
  }
}

// GET /api/users/:id (Admin)
async function getUserById(req, res, next) {
  try {
    const idUser = parsePositiveInt(req.params.id);
    if (!idUser) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'ID user tidak valid',
      });
    }

    const result = await pool.query(
      `SELECT
        u.id_user,
        u.id_role,
        r.nama_role,
        u.nama,
        u.email,
        u.no_hp,
        u.status_aktif,
        u.created_at
      FROM users u
      JOIN roles r ON r.id_role = u.id_role
      WHERE u.id_user = $1`,
      [idUser]
    );

    if (result.rows.length === 0) {
      return errorResponse(res, {
        statusCode: 404,
        message: 'User tidak ditemukan',
      });
    }

    return successResponse(res, {
      statusCode: 200,
      message: 'Berhasil mengambil detail user',
      data: result.rows[0],
    });
  } catch (err) {
    return next(err);
  }
}

// POST /api/users (Admin)
async function createUser(req, res, next) {
  const client = await pool.connect();
  try {
    const { nama, email, password, no_hp, id_role } = req.body || {};

    if (!nama || typeof nama !== 'string' || !nama.trim()) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'Nama wajib diisi',
      });
    }

    if (!email || typeof email !== 'string' || !email.trim()) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'Email wajib diisi',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'Format email tidak valid',
      });
    }

    if (!password || typeof password !== 'string' || password.length < 6) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'Password wajib diisi minimal 6 karakter',
      });
    }

    const parsedRoleId = parsePositiveInt(id_role);
    if (!parsedRoleId) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'id_role wajib diisi dengan angka valid',
      });
    }

    const roleCheck = await client.query(
      'SELECT id_role, nama_role FROM roles WHERE id_role = $1',
      [parsedRoleId]
    );
    if (roleCheck.rows.length === 0) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'Role dengan id_role tersebut tidak ditemukan',
      });
    }

    const role = roleCheck.rows[0];
    const passwordHash = await bcrypt.hash(password, 10);
    const cleanedNoHp =
      no_hp !== undefined && no_hp !== null && String(no_hp).trim() !== ''
        ? String(no_hp).trim()
        : null;

    await client.query('BEGIN');

    const insertResult = await client.query(
      `INSERT INTO users (id_role, nama, email, password_hash, no_hp)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id_user, id_role, nama, email, no_hp, status_aktif, created_at`,
      [parsedRoleId, nama.trim(), normalizedEmail, passwordHash, cleanedNoHp]
    );

    const newUser = {
      ...insertResult.rows[0],
      nama_role: role.nama_role,
    };

    await catatLog(client, {
      id_user: req.user.id_user,
      aksi: 'CREATE',
      nama_tabel: 'users',
      id_record: newUser.id_user,
      keterangan: `Menambahkan user baru ${newUser.email} dengan role ${role.nama_role}`,
    });

    await client.query('COMMIT');

    return successResponse(res, {
      statusCode: 201,
      message: 'User berhasil ditambahkan',
      data: newUser,
    });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});

    if (err.code === '23505') {
      return errorResponse(res, {
        statusCode: 409,
        message: 'Email sudah terdaftar. Gunakan email lain',
      });
    }

    if (err.code === '23503') {
      return errorResponse(res, {
        statusCode: 400,
        message: 'id_role tidak valid',
      });
    }

    return next(err);
  } finally {
    client.release();
  }
}

// PUT /api/users/:id (Admin)
async function updateUser(req, res, next) {
  const client = await pool.connect();
  try {
    const idUser = parsePositiveInt(req.params.id);
    if (!idUser) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'ID user tidak valid',
      });
    }

    const { nama, email, no_hp, id_role, password } = req.body || {};

    if (!nama || typeof nama !== 'string' || !nama.trim()) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'Nama wajib diisi',
      });
    }

    if (!email || typeof email !== 'string' || !email.trim()) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'Email wajib diisi',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'Format email tidak valid',
      });
    }

    const parsedRoleId = parsePositiveInt(id_role);
    if (!parsedRoleId) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'id_role wajib diisi dengan angka valid',
      });
    }

    const isPasswordProvided = password !== undefined && password !== null && String(password) !== '';
    if (isPasswordProvided && (typeof password !== 'string' || password.length < 6)) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'Password baru minimal 6 karakter',
      });
    }

    const existingResult = await client.query(
      'SELECT id_user FROM users WHERE id_user = $1',
      [idUser]
    );
    if (existingResult.rows.length === 0) {
      return errorResponse(res, {
        statusCode: 404,
        message: 'User tidak ditemukan',
      });
    }

    const roleCheck = await client.query(
      'SELECT id_role, nama_role FROM roles WHERE id_role = $1',
      [parsedRoleId]
    );
    if (roleCheck.rows.length === 0) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'Role dengan id_role tersebut tidak ditemukan',
      });
    }

    const role = roleCheck.rows[0];
    const cleanedNoHp =
      no_hp !== undefined && no_hp !== null && String(no_hp).trim() !== ''
        ? String(no_hp).trim()
        : null;

    await client.query('BEGIN');

    let updateResult;
    if (isPasswordProvided) {
      const passwordHash = await bcrypt.hash(password, 10);
      updateResult = await client.query(
        `UPDATE users
        SET nama = $1, email = $2, no_hp = $3, id_role = $4, password_hash = $5
        WHERE id_user = $6
        RETURNING id_user, id_role, nama, email, no_hp, status_aktif, created_at`,
        [nama.trim(), normalizedEmail, cleanedNoHp, parsedRoleId, passwordHash, idUser]
      );
    } else {
      updateResult = await client.query(
        `UPDATE users
        SET nama = $1, email = $2, no_hp = $3, id_role = $4
        WHERE id_user = $5
        RETURNING id_user, id_role, nama, email, no_hp, status_aktif, created_at`,
        [nama.trim(), normalizedEmail, cleanedNoHp, parsedRoleId, idUser]
      );
    }

    const updatedUser = {
      ...updateResult.rows[0],
      nama_role: role.nama_role,
    };

    await catatLog(client, {
      id_user: req.user.id_user,
      aksi: 'UPDATE',
      nama_tabel: 'users',
      id_record: updatedUser.id_user,
      keterangan: `Memperbarui data user ${updatedUser.email} (role: ${role.nama_role}${isPasswordProvided ? ', password diperbarui' : ''})`,
    });

    await client.query('COMMIT');

    return successResponse(res, {
      statusCode: 200,
      message: 'Data user berhasil diperbarui',
      data: updatedUser,
    });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});

    if (err.code === '23505') {
      return errorResponse(res, {
        statusCode: 409,
        message: 'Email sudah digunakan oleh user lain',
      });
    }

    if (err.code === '23503') {
      return errorResponse(res, {
        statusCode: 400,
        message: 'id_role tidak valid',
      });
    }

    return next(err);
  } finally {
    client.release();
  }
}

// PATCH /api/users/:id/status (Admin)
async function updateUserStatus(req, res, next) {
  const client = await pool.connect();
  try {
    const idUser = parsePositiveInt(req.params.id);
    if (!idUser) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'ID user tidak valid',
      });
    }

    const { status_aktif } = req.body || {};
    if (typeof status_aktif !== 'boolean') {
      return errorResponse(res, {
        statusCode: 400,
        message: 'Field status_aktif wajib berupa boolean (true atau false)',
      });
    }

    // Cegah Admin menonaktifkan akunnya sendiri
    if (idUser === req.user.id_user && status_aktif === false) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'Anda tidak dapat menonaktifkan akun Anda sendiri',
      });
    }

    await client.query('BEGIN');

    const updateResult = await client.query(
      `UPDATE users u
      SET status_aktif = $1
      FROM roles r
      WHERE u.id_user = $2 AND r.id_role = u.id_role
      RETURNING u.id_user, u.id_role, r.nama_role, u.nama, u.email, u.no_hp, u.status_aktif, u.created_at`,
      [status_aktif, idUser]
    );

    if (updateResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return errorResponse(res, {
        statusCode: 404,
        message: 'User tidak ditemukan',
      });
    }

    const updatedUser = updateResult.rows[0];

    await catatLog(client, {
      id_user: req.user.id_user,
      aksi: 'UPDATE_STATUS',
      nama_tabel: 'users',
      id_record: updatedUser.id_user,
      keterangan: `${status_aktif ? 'Mengaktifkan' : 'Menonaktifkan'} akun user ${updatedUser.email}`,
    });

    await client.query('COMMIT');

    return successResponse(res, {
      statusCode: 200,
      message: `User berhasil ${status_aktif ? 'diaktifkan' : 'dinonaktifkan'}`,
      data: updatedUser,
    });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    return next(err);
  } finally {
    client.release();
  }
}

module.exports = {
  getRoles,
  getUsers,
  getUserById,
  createUser,
  updateUser,
  updateUserStatus,
};
