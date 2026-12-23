const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
const { errorResponse } = require('../utils/response');

// Middleware untuk memverifikasi JWT token dari header Authorization: Bearer <token>
async function verifyToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return errorResponse(res, {
        statusCode: 401,
        message: 'Akses ditolak. Token autentikasi tidak ditemukan',
      });
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return errorResponse(res, {
        statusCode: 401,
        message: 'Akses ditolak. Format token tidak valid',
      });
    }

    if (!process.env.JWT_SECRET) {
      const err = new Error('Konfigurasi JWT_SECRET belum diatur di environment server');
      err.statusCode = 500;
      return next(err);
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (jwtErr) {
      const message =
        jwtErr.name === 'TokenExpiredError'
          ? 'Token sudah kedaluwarsa. Silakan login kembali'
          : 'Token autentikasi tidak valid';

      return errorResponse(res, {
        statusCode: 401,
        message,
      });
    }

    // Pastikan user masih ada di database dan status_aktif = true
    const result = await pool.query(
      `SELECT
        u.id_user,
        u.id_role,
        r.nama_role,
        u.nama,
        u.email,
        u.status_aktif
      FROM users u
      JOIN roles r ON r.id_role = u.id_role
      WHERE u.id_user = $1`,
      [decoded.id_user]
    );

    if (result.rows.length === 0) {
      return errorResponse(res, {
        statusCode: 401,
        message: 'User tidak ditemukan atau token tidak valid',
      });
    }

    const user = result.rows[0];

    if (!user.status_aktif) {
      return errorResponse(res, {
        statusCode: 401,
        message: 'Akun Anda tidak aktif. Silakan hubungi admin',
      });
    }

    // Simpan payload user yang terverifikasi ke req.user
    req.user = {
      id_user: user.id_user,
      id_role: user.id_role,
      nama_role: user.nama_role,
      nama: user.nama,
      email: user.email,
    };

    return next();
  } catch (err) {
    return next(err);
  }
}

// Middleware untuk membatasi akses endpoint berdasarkan nama_role ('admin', 'pengirim', 'koordinator')
function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return errorResponse(res, {
        statusCode: 401,
        message: 'Autentikasi diperlukan sebelum pengecekan hak akses',
      });
    }

    if (!allowedRoles.includes(req.user.nama_role)) {
      return errorResponse(res, {
        statusCode: 403,
        message: 'Akses ditolak. Anda tidak memiliki izin untuk mengakses resource ini',
      });
    }

    return next();
  };
}

module.exports = {
  verifyToken,
  authorizeRoles,
};
