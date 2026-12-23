const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
const { successResponse, errorResponse } = require('../utils/response');
const { catatLog } = require('../utils/logger');

// Helper untuk mengambil posko aktif yang dipegang oleh koordinator (jika ada)
async function getPoskoAktifKoordinator(idKoordinator) {
  const result = await pool.query(
    `SELECT id_posko, nama_posko
    FROM posko
    WHERE id_koordinator = $1 AND status_posko = 'aktif'
    LIMIT 1`,
    [idKoordinator]
  );

  return result.rows[0] || null;
}

// POST /api/auth/login
async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};

    if (!email || !password || typeof email !== 'string' || typeof password !== 'string' || !email.trim()) {
      return errorResponse(res, {
        statusCode: 400,
        message: 'Email dan password wajib diisi',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Cari user beserta role-nya
    const userResult = await pool.query(
      `SELECT
        u.id_user,
        u.id_role,
        r.nama_role,
        u.nama,
        u.email,
        u.password_hash,
        u.no_hp,
        u.status_aktif,
        u.created_at
      FROM users u
      JOIN roles r ON r.id_role = u.id_role
      WHERE LOWER(u.email) = $1`,
      [normalizedEmail]
    );

    if (userResult.rows.length === 0) {
      return errorResponse(res, {
        statusCode: 401,
        message: 'Email atau password salah',
      });
    }

    const user = userResult.rows[0];

    // Tolak jika akun tidak aktif
    if (!user.status_aktif) {
      return errorResponse(res, {
        statusCode: 403,
        message: 'Akun Anda tidak aktif. Silakan hubungi admin',
      });
    }

    // Verifikasi password dengan bcrypt
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      return errorResponse(res, {
        statusCode: 401,
        message: 'Email atau password salah',
      });
    }

    if (!process.env.JWT_SECRET) {
      const err = new Error('Konfigurasi JWT_SECRET belum diatur di environment server');
      err.statusCode = 500;
      return next(err);
    }

    // Buat JWT token
    const tokenPayload = {
      id_user: user.id_user,
      id_role: user.id_role,
      nama_role: user.nama_role,
      nama: user.nama,
      email: user.email,
    };

    const token = jwt.sign(tokenPayload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '1d',
    });

    // Susun data user tanpa password_hash
    const userData = {
      id_user: user.id_user,
      id_role: user.id_role,
      nama_role: user.nama_role,
      nama: user.nama,
      email: user.email,
      no_hp: user.no_hp,
      status_aktif: user.status_aktif,
    };

    // Jika koordinator, sertakan info posko aktif yang dipegang (jika ada)
    if (user.nama_role === 'koordinator') {
      const poskoAktif = await getPoskoAktifKoordinator(user.id_user);
      userData.id_posko = poskoAktif ? poskoAktif.id_posko : null;
      userData.nama_posko = poskoAktif ? poskoAktif.nama_posko : null;
    }

    // Catat aktivitas login ke tabel log_aktivitas
    await catatLog(pool, {
      id_user: user.id_user,
      aksi: 'LOGIN',
      nama_tabel: 'users',
      id_record: user.id_user,
      keterangan: `User ${user.email} (${user.nama_role}) berhasil login`,
    });

    return successResponse(res, {
      statusCode: 200,
      message: 'Login berhasil',
      data: {
        token,
        user: userData,
      },
    });
  } catch (err) {
    return next(err);
  }
}

// GET /api/auth/me
async function getMe(req, res, next) {
  try {
    const userResult = await pool.query(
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
      [req.user.id_user]
    );

    if (userResult.rows.length === 0) {
      return errorResponse(res, {
        statusCode: 404,
        message: 'User tidak ditemukan',
      });
    }

    const user = userResult.rows[0];

    const userData = {
      id_user: user.id_user,
      id_role: user.id_role,
      nama_role: user.nama_role,
      nama: user.nama,
      email: user.email,
      no_hp: user.no_hp,
      status_aktif: user.status_aktif,
      created_at: user.created_at,
    };

    if (user.nama_role === 'koordinator') {
      const poskoAktif = await getPoskoAktifKoordinator(user.id_user);
      userData.id_posko = poskoAktif ? poskoAktif.id_posko : null;
      userData.nama_posko = poskoAktif ? poskoAktif.nama_posko : null;
    }

    return successResponse(res, {
      statusCode: 200,
      message: 'Berhasil mengambil profil user',
      data: userData,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  login,
  getMe,
};
