const express = require('express');
const {
  getAllPosko,
  getPoskoById,
  createPosko,
  updatePosko,
  updatePoskoStatus,
} = require('../controllers/poskoController');
const { verifyToken, authorizeRoles } = require('../middlewares/authMiddleware');

const router = express.Router();

// Admin & Koordinator (koordinator hanya melihat/akses posko miliknya)
router.get('/', verifyToken, authorizeRoles('admin', 'koordinator'), getAllPosko);
router.get('/:id', verifyToken, authorizeRoles('admin', 'koordinator'), getPoskoById);

// Khusus Admin
router.post('/', verifyToken, authorizeRoles('admin'), createPosko);
router.put('/:id', verifyToken, authorizeRoles('admin'), updatePosko);
router.patch('/:id/status', verifyToken, authorizeRoles('admin'), updatePoskoStatus);

module.exports = router;
