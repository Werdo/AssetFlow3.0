const express = require('express');
const router = express.Router();

const {
  getLocations,
  getLocationById,
  createLocation,
  updateLocation,
  deleteLocation,
  locationValidation
} = require('../controllers/locationController');

const { authenticate, authorize } = require('../middleware/auth');

/**
 * @route   GET /api/locations
 * @desc    Obtener todas las ubicaciones (con filtros y paginación)
 * @access  Private
 */
router.get('/', authenticate, getLocations);

/**
 * @route   GET /api/locations/:id
 * @desc    Obtener ubicación por ID
 * @access  Private
 */
router.get('/:id', authenticate, getLocationById);

/**
 * @route   POST /api/locations
 * @desc    Crear nueva ubicación
 * @access  Private (Manager/Admin)
 */
router.post('/', authenticate, authorize('admin', 'manager'), locationValidation, createLocation);

/**
 * @route   PUT /api/locations/:id
 * @desc    Actualizar ubicación
 * @access  Private (Manager/Admin)
 */
router.put('/:id', authenticate, authorize('admin', 'manager'), locationValidation, updateLocation);

/**
 * @route   DELETE /api/locations/:id
 * @desc    Eliminar ubicación (soft delete)
 * @access  Private (Admin only)
 */
router.delete('/:id', authenticate, authorize('admin'), deleteLocation);

module.exports = router;
