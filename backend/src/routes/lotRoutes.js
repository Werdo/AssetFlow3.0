const express = require('express');
const router = express.Router();

const {
  getLots,
  getLotById,
  createLot,
  updateLot,
  getLotsByArticle,
  getExpiringSoonLots,
  getOldestAvailable,
  toggleBlockLot,
  lotValidation
} = require('../controllers/lotController');

const { authenticate, authorize } = require('../middleware/auth');

/**
 * @route   GET /api/lots/expiring-soon
 * @desc    Obtener lotes próximos a expirar
 * @access  Private
 */
router.get('/expiring-soon', authenticate, getExpiringSoonLots);

/**
 * @route   GET /api/lots/by-article/:articleId
 * @desc    Obtener lotes por artículo
 * @access  Private
 */
router.get('/by-article/:articleId', authenticate, getLotsByArticle);

/**
 * @route   GET /api/lots/oldest-available/:articleId
 * @desc    Obtener lote más antiguo disponible (FIFO)
 * @access  Private
 */
router.get('/oldest-available/:articleId', authenticate, getOldestAvailable);

/**
 * @route   PATCH /api/lots/:id/block
 * @desc    Bloquear/desbloquear lote
 * @access  Private (Manager/Admin)
 */
router.patch('/:id/block', authenticate, authorize('admin', 'manager'), toggleBlockLot);

/**
 * @route   GET /api/lots
 * @desc    Obtener todos los lotes (con filtros y paginación)
 * @access  Private
 */
router.get('/', authenticate, getLots);

/**
 * @route   GET /api/lots/:id
 * @desc    Obtener lote por ID
 * @access  Private
 */
router.get('/:id', authenticate, getLotById);

/**
 * @route   POST /api/lots
 * @desc    Crear nuevo lote
 * @access  Private (Manager/Admin)
 */
router.post('/', authenticate, authorize('admin', 'manager'), lotValidation, createLot);

/**
 * @route   PUT /api/lots/:id
 * @desc    Actualizar lote
 * @access  Private (Manager/Admin)
 */
router.put('/:id', authenticate, authorize('admin', 'manager'), lotValidation, updateLot);

module.exports = router;
