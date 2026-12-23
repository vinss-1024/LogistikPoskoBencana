const express = require('express');
const {
  getAllPermintaan,
  getPermintaanById,
  createPermintaan,
  cancelPermintaan,
} = require('../controllers/permintaanController');
const { verifyToken, authorizeRoles } = require('../middlewares/authMiddleware');

const router = express.Router();

// Admin & Koordinator (koordinator hanya melihat permintaan posko miliknya)
router.get('/', verifyToken, authorizeRoles('admin', 'koordinator'), getAllPermintaan);
router.get('/:id', verifyToken, authorizeRoles('admin', 'koordinator'), getPermintaanById);

// Khusus Koordinator: buat permintaan baru
router.post('/', verifyToken, authorizeRoles('koordinator'), createPermintaan);

// Koordinator pemilik atau Admin: batalkan permintaan yang masih 'menunggu'
router.patch('/:id/batal', verifyToken, authorizeRoles('admin', 'koordinator'), cancelPermintaan);

module.exports = router;
