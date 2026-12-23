const path = require('path');
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const multer = require('multer');
const routes = require('./routes');
const { successResponse, errorResponse } = require('./utils/response');

const app = express();

// Konfigurasi CORS:
// - Jika FRONTEND_URL kosong atau '*', izinkan semua origin (memudahkan uji awal)
// - Jika FRONTEND_URL diisi (mendukung banyak URL dipisah koma), izinkan origin tsb + http://localhost:5173
function buildCorsOptions() {
  const rawFrontendUrl = (process.env.FRONTEND_URL || '').trim();
  if (!rawFrontendUrl || rawFrontendUrl === '*') {
    return { origin: true, credentials: true };
  }

  const allowedOrigins = new Set(
    rawFrontendUrl
      .split(',')
      .map((u) => u.trim().replace(/\/+$/, ''))
      .filter(Boolean)
  );

  if (allowedOrigins.has('*')) {
    return { origin: true, credentials: true };
  }

  allowedOrigins.add('http://localhost:5173');

  return {
    origin(origin, callback) {
      // Izinkan request non-browser (Postman, curl, health check) tanpa header Origin
      if (!origin) return callback(null, true);

      const normalizedOrigin = origin.replace(/\/+$/, '');
      if (allowedOrigins.has(normalizedOrigin)) {
        return callback(null, true);
      }

      const err = new Error(`Origin ${origin} tidak diizinkan oleh kebijakan CORS`);
      err.statusCode = 403;
      return callback(err);
    },
    credentials: true,
  };
}

// 1. Middleware global
app.use(cors(buildCorsOptions()));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 2. Static folder untuk mengakses foto bukti pengiriman lokal lewat URL /uploads/...
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// 3. Route root sederhana
app.get('/', (req, res) => {
  return successResponse(res, {
    message: 'API Logistik Posko Bantuan Bencana Alam aktif. Cek /api/health untuk status database.',
  });
});

// 4. Daftarkan seluruh route API di bawah prefix /api
app.use('/api', routes);

// 5. Penangkap jika endpoint tidak ditemukan (404)
app.use((req, res) => {
  return errorResponse(res, {
    statusCode: 404,
    message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan`,
  });
});

// 6. Penangkap error global (agar server tidak crash dan format JSON tetap rapi)
app.use((err, req, res, next) => {
  console.error('[ERROR]', err);

  // Tangani body JSON yang tidak valid dari express.json()
  if (err.type === 'entity.parse.failed') {
    return errorResponse(res, {
      statusCode: 400,
      message: 'Format JSON pada body request tidak valid',
    });
  }

  // Tangani error upload dari multer (ukuran file, jumlah file, atau nama field)
  if (err instanceof multer.MulterError) {
    let message = 'Gagal mengunggah file';
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'Ukuran file terlalu besar. Maksimal 4 MB per foto';
    } else if (err.code === 'LIMIT_FILE_COUNT') {
      message = 'Jumlah file melebihi batas maksimal 5 foto per upload';
    } else if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      message = 'Field upload tidak sesuai atau jumlah file melebihi batas (gunakan field "foto", maksimal 5 foto)';
    } else if (err.message) {
      message = err.message;
    }

    return errorResponse(res, {
      statusCode: 400,
      message,
    });
  }

  const statusCode = err.statusCode || err.status || 500;
  return errorResponse(res, {
    statusCode,
    message: err.message || 'Terjadi kesalahan internal pada server',
    errors: err.errors || null,
  });
});

module.exports = app;
