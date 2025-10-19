const express = require('express');
const router = express.Router();

const {
  getClients,
  getClientById,
  createClient,
  updateClient,
  deleteClient,
  getClientStats,
  clientValidation
} = require('../controllers/clientController');

const { authenticate, authorize } = require('../middleware/auth');

/**
 * @route   GET /api/clients/:id/stats
 * @desc    Obtener estadísticas del cliente
 * @access  Private
 */
router.get('/:id/stats', authenticate, getClientStats);

/**
 * @route   GET /api/clients
 * @desc    Obtener todos los clientes (con filtros y paginación)
 * @access  Private
 */
router.get('/', authenticate, getClients);

/**
 * @route   GET /api/clients/:id
 * @desc    Obtener cliente por ID
 * @access  Private
 */
router.get('/:id', authenticate, getClientById);

/**
 * @route   POST /api/clients
 * @desc    Crear nuevo cliente
 * @access  Private (Manager/Admin)
 */
router.post('/', authenticate, authorize('admin', 'manager'), clientValidation, createClient);

/**
 * @route   PUT /api/clients/:id
 * @desc    Actualizar cliente
 * @access  Private (Manager/Admin)
 */
router.put('/:id', authenticate, authorize('admin', 'manager'), clientValidation, updateClient);

/**
 * @route   DELETE /api/clients/:id
 * @desc    Eliminar cliente (soft delete)
 * @access  Private (Admin only)
 */
router.delete('/:id', authenticate, authorize('admin'), deleteClient);

module.exports = router;
