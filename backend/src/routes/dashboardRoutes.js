const express = require('express');
const { getAdminDashboard, getDaftarSelisih } = require('../controllers/dashboardController');
const { verifyToken, authorizeRoles } = require('../middlewares/authMiddleware');

const router = express.Router();
const adminOnly = [verifyToken, authorizeRoles('admin')];

// Dashboard ringkasan & analitik khusus Admin
router.get('/admin', ...adminOnly, getAdminDashboard);

// Daftar lengkap item selisih khusus Admin
router.get('/selisih', ...adminOnly, getDaftarSelisih);

module.exports = router;
