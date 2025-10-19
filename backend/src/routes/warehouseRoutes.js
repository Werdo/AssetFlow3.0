const express = require('express');
const router = express.Router();

const {
  getWarehouses,
  getWarehouseById,
  createWarehouse,
  updateWarehouse,
  deleteWarehouse,
  getWarehouseLocations,
  getWarehouseStockSummary,
  warehouseValidation
} = require('../controllers/warehouseController');

const { authenticate, authorize } = require('../middleware/auth');

/**
 * @route   GET /api/warehouses/:id/locations
 * @desc    Obtener ubicaciones de un almacén
 * @access  Private
 */
router.get('/:id/locations', authenticate, getWarehouseLocations);

/**
 * @route   GET /api/warehouses/:id/stock-summary
 * @desc    Obtener resumen de stock del almacén
 * @access  Private
 */
router.get('/:id/stock-summary', authenticate, getWarehouseStockSummary);

/**
 * @route   GET /api/warehouses
 * @desc    Obtener todos los almacenes (con filtros y paginación)
 * @access  Private
 */
router.get('/', authenticate, getWarehouses);

/**
 * @route   GET /api/warehouses/:id
 * @desc    Obtener almacén por ID
 * @access  Private
 */
router.get('/:id', authenticate, getWarehouseById);

/**
 * @route   POST /api/warehouses
 * @desc    Crear nuevo almacén
 * @access  Private (Manager/Admin)
 */
router.post('/', authenticate, authorize('admin', 'manager'), warehouseValidation, createWarehouse);

/**
 * @route   PUT /api/warehouses/:id
 * @desc    Actualizar almacén
 * @access  Private (Manager/Admin)
 */
router.put('/:id', authenticate, authorize('admin', 'manager'), warehouseValidation, updateWarehouse);

/**
 * @route   DELETE /api/warehouses/:id
 * @desc    Eliminar almacén (soft delete)
 * @access  Private (Admin only)
 */
router.delete('/:id', authenticate, authorize('admin'), deleteWarehouse);

module.exports = router;
