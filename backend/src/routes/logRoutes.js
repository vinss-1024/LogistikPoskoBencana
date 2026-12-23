const express = require('express');
const { getLogs } = require('../controllers/logController');
const { verifyToken, authorizeRoles } = require('../middlewares/authMiddleware');

const router = express.Router();

// Log aktivitas khusus Admin
router.get('/', verifyToken, authorizeRoles('admin'), getLogs);

module.exports = router;
