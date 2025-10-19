const express = require('express');
const router = express.Router();

const {
  getFamilies,
  getFamilyById,
  createFamily,
  updateFamily,
  deleteFamily,
  getFamilyTree,
  familyValidation
} = require('../controllers/familyController');

const { authenticate, authorize } = require('../middleware/auth');

/**
 * @route   GET /api/families/tree
 * @desc    Obtener árbol jerárquico de familias
 * @access  Private
 */
router.get('/tree', authenticate, getFamilyTree);

/**
 * @route   GET /api/families
 * @desc    Obtener todas las familias (con filtros y paginación)
 * @access  Private
 */
router.get('/', authenticate, getFamilies);

/**
 * @route   GET /api/families/:id
 * @desc    Obtener familia por ID
 * @access  Private
 */
router.get('/:id', authenticate, getFamilyById);

/**
 * @route   POST /api/families
 * @desc    Crear nueva familia
 * @access  Private (Manager/Admin)
 */
router.post('/', authenticate, authorize('admin', 'manager'), familyValidation, createFamily);

/**
 * @route   PUT /api/families/:id
 * @desc    Actualizar familia
 * @access  Private (Manager/Admin)
 */
router.put('/:id', authenticate, authorize('admin', 'manager'), familyValidation, updateFamily);

/**
 * @route   DELETE /api/families/:id
 * @desc    Eliminar familia (soft delete)
 * @access  Private (Admin only)
 */
router.delete('/:id', authenticate, authorize('admin'), deleteFamily);

module.exports = router;
