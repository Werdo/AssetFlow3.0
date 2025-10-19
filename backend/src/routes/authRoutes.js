const express = require('express');
const router = express.Router();

const {
  register,
  registerValidation,
  login,
  loginValidation,
  getMe,
  getUsers
} = require('../controllers/authController');

const { authenticate, authorize } = require('../middleware/auth');

/**
 * @route   POST /api/auth/register
 * @desc    Registrar nuevo usuario
 * @access  Public (en producción podría ser solo Admin)
 */
router.post('/register', registerValidation, register);

/**
 * @route   POST /api/auth/login
 * @desc    Login de usuario
 * @access  Public
 */
router.post('/login', loginValidation, login);

/**
 * @route   GET /api/auth/me
 * @desc    Obtener datos del usuario actual
 * @access  Private
 */
router.get('/me', authenticate, getMe);

/**
 * @route   GET /api/auth/users
 * @desc    Listar todos los usuarios
 * @access  Private (Admin only)
 */
router.get('/users', authenticate, authorize('admin'), getUsers);

module.exports = router;
