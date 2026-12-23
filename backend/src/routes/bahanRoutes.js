const express = require('express');
const {
  getAllBahan,
  getBahanById,
  createBahan,
  updateBahan,
  updateStok,
} = require('../controllers/bahanController');
const { verifyToken, authorizeRoles } = require('../middlewares/authMiddleware');

const router = express.Router();
const allRoles = [verifyToken, authorizeRoles('admin', 'pengirim', 'koordinator')];
const adminOnly = [verifyToken, authorizeRoles('admin')];

// Semua role login bisa melihat bahan & stok gudang
router.get('/bahan', ...allRoles, getAllBahan);
router.get('/bahan/:id', ...allRoles, getBahanById);

// Khusus Admin: kelola bahan & stok gudang
router.post('/bahan', ...adminOnly, createBahan);
router.put('/bahan/:id', ...adminOnly, updateBahan);
router.patch('/stok/:id_bahan', ...adminOnly, updateStok);

module.exports = router;
