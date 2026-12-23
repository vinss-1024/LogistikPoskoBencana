const express = require('express');
const {
  getAllPengiriman,
  getPengirimanById,
  createPengiriman,
  cancelPengiriman,
  mulaiPengiriman,
  uploadBuktiPengiriman,
  tandaiTerkirim,
  konfirmasiPenerimaan,
} = require('../controllers/pengirimanController');
const { verifyToken, authorizeRoles } = require('../middlewares/authMiddleware');
const { uploadBuktiFoto } = require('../middlewares/uploadMiddleware');

const router = express.Router();

// Admin, Pengirim, Koordinator (scoping per role di controller)
router.get('/', verifyToken, authorizeRoles('admin', 'pengirim', 'koordinator'), getAllPengiriman);
router.get('/:id', verifyToken, authorizeRoles('admin', 'pengirim', 'koordinator'), getPengirimanById);

// Khusus Admin: buat pengiriman & batalkan pengiriman 'direncanakan'
router.post('/', verifyToken, authorizeRoles('admin'), createPengiriman);
router.patch('/:id/batal', verifyToken, authorizeRoles('admin'), cancelPengiriman);

// Khusus Pengirim yang ditugaskan: mulai, upload bukti foto, tandai terkirim
router.patch('/:id/mulai', verifyToken, authorizeRoles('pengirim'), mulaiPengiriman);
router.post('/:id/bukti', verifyToken, authorizeRoles('pengirim'), uploadBuktiFoto, uploadBuktiPengiriman);
router.patch('/:id/terkirim', verifyToken, authorizeRoles('pengirim'), tandaiTerkirim);

// Khusus Koordinator pemilik posko: konfirmasi penerimaan
router.post('/:id/konfirmasi', verifyToken, authorizeRoles('koordinator'), konfirmasiPenerimaan);

module.exports = router;
