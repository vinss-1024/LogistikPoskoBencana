const express = require('express');
const {
  getRoles,
  getUsers,
  getUserById,
  createUser,
  updateUser,
  updateUserStatus,
} = require('../controllers/userController');
const { verifyToken, authorizeRoles } = require('../middlewares/authMiddleware');

const router = express.Router();
const adminOnly = [verifyToken, authorizeRoles('admin')];

// Roles (khusus Admin)
router.get('/roles', ...adminOnly, getRoles);

// Users CRUD & Status (khusus Admin)
router.get('/users', ...adminOnly, getUsers);
router.get('/users/:id', ...adminOnly, getUserById);
router.post('/users', ...adminOnly, createUser);
router.put('/users/:id', ...adminOnly, updateUser);
router.patch('/users/:id/status', ...adminOnly, updateUserStatus);

module.exports = router;
