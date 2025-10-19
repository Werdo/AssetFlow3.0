const express = require('express');
const router = express.Router();

const {
  getDeposits,
  getDepositById,
  createDeposit,
  updateDeposit,
  verifyDeposit,
  cancelDeposit,
  getDepositsByClient,
  getDepositsSummary,
  depositValidation
} = require('../controllers/depositController');

const { authenticate, authorize } = require('../middleware/auth');

/**
 * @route   GET /api/deposits/summary
 * @desc    Obtener resumen de ingresos
 * @access  Private (Manager/Admin)
 */
router.get('/summary', authenticate, authorize('admin', 'manager'), getDepositsSummary);

/**
 * @route   GET /api/deposits/by-client/:clientId
 * @desc    Obtener ingresos por cliente
 * @access  Private
 */
router.get('/by-client/:clientId', authenticate, getDepositsByClient);

/**
 * @route   POST /api/deposits/:id/verify
 * @desc    Verificar ingreso
 * @access  Private (Manager/Admin)
 */
router.post('/:id/verify', authenticate, authorize('admin', 'manager'), verifyDeposit);

/**
 * @route   POST /api/deposits/:id/cancel
 * @desc    Cancelar ingreso
 * @access  Private (Manager/Admin)
 */
router.post('/:id/cancel', authenticate, authorize('admin', 'manager'), cancelDeposit);

/**
 * @route   GET /api/deposits
 * @desc    Obtener todos los ingresos (con filtros y paginación)
 * @access  Private
 */
router.get('/', authenticate, getDeposits);

/**
 * @route   GET /api/deposits/:id
 * @desc    Obtener ingreso por ID
 * @access  Private
 */
router.get('/:id', authenticate, getDepositById);

/**
 * @route   POST /api/deposits
 * @desc    Crear nuevo ingreso
 * @access  Private (Manager/Admin)
 */
router.post('/', authenticate, authorize('admin', 'manager'), depositValidation, createDeposit);

/**
 * @route   PUT /api/deposits/:id
 * @desc    Actualizar ingreso
 * @access  Private (Manager/Admin)
 */
router.put('/:id', authenticate, authorize('admin', 'manager'), depositValidation, updateDeposit);

module.exports = router;
