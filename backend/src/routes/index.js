const express = require('express');
const { testConnection } = require('../config/db');
const { successResponse, errorResponse } = require('../utils/response');
const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const poskoRoutes = require('./poskoRoutes');
const kategoriRoutes = require('./kategoriRoutes');
const bahanRoutes = require('./bahanRoutes');
const permintaanRoutes = require('./permintaanRoutes');
const pengirimanRoutes = require('./pengirimanRoutes');
const dashboardRoutes = require('./dashboardRoutes');
const logRoutes = require('./logRoutes');

const router = express.Router();

// GET /api/health
// Endpoint untuk mengecek apakah server Express dan koneksi PostgreSQL sehat.
router.get('/health', async (req, res) => {
  try {
    const dbInfo = await testConnection();
    return successResponse(res, {
      statusCode: 200,
      message: 'Server backend dan database PostgreSQL terhubung dengan baik',
      data: {
        status: 'ok',
        database: {
          connected: true,
          name: dbInfo.database_name,
          server_time: dbInfo.server_time,
        },
      },
    });
  } catch (err) {
    return errorResponse(res, {
      statusCode: 503,
      message: 'Server berjalan, tetapi koneksi ke PostgreSQL gagal. Periksa DB_NAME, DB_USER, dan DB_PASSWORD di file .env',
      errors: err.message,
    });
  }
});

// Tahap 1: Route autentikasi (/api/auth/login, /api/auth/me)
router.use('/auth', authRoutes);

// Tahap 2: Route Master Data
router.use('/', userRoutes); // /api/roles, /api/users
router.use('/posko', poskoRoutes); // /api/posko
router.use('/kategori', kategoriRoutes); // /api/kategori
router.use('/', bahanRoutes); // /api/bahan, /api/stok/:id_bahan

// Tahap 3: Route Transaksi Utama
router.use('/permintaan', permintaanRoutes); // /api/permintaan
router.use('/pengiriman', pengirimanRoutes); // /api/pengiriman

// Tahap 4: Dashboard Admin & Log Aktivitas
router.use('/dashboard', dashboardRoutes); // /api/dashboard/admin, /api/dashboard/selisih
router.use('/logs', logRoutes); // /api/logs

module.exports = router;
