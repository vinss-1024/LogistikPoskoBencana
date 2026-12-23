const express = require('express');
const {
  getAllKategori,
  createKategori,
  updateKategori,
  deleteKategori,
} = require('../controllers/kategoriController');
const { verifyToken, authorizeRoles } = require('../middlewares/authMiddleware');

const router = express.Router();

// Semua role login (admin, pengirim, koordinator)
router.get('/', verifyToken, authorizeRoles('admin', 'pengirim', 'koordinator'), getAllKategori);

// Khusus Admin
router.post('/', verifyToken, authorizeRoles('admin'), createKategori);
router.put('/:id', verifyToken, authorizeRoles('admin'), updateKategori);
router.delete('/:id', verifyToken, authorizeRoles('admin'), deleteKategori);

module.exports = router;
