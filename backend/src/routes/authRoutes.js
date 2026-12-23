const express = require('express');
const { login, getMe } = require('../controllers/authController');
const { verifyToken } = require('../middlewares/authMiddleware');

const router = express.Router();

// POST /api/auth/login
router.post('/login', login);

// GET /api/auth/me (dilindungi JWT)
router.get('/me', verifyToken, getMe);

module.exports = router;
