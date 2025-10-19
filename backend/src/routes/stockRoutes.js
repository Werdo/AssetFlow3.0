const express = require('express');
const router = express.Router();

const {
  getStock,
  getStockById,
  getStockByArticle,
  getStockByWarehouse,
  adjustStock,
  transferStock,
  reserveStock,
  unreserveStock,
  stockAdjustmentValidation,
  stockTransferValidation
} = require('../controllers/stockController');

const { authenticate, authorize } = require('../middleware/auth');

/**
 * @route   GET /api/stock/by-article/:articleId
 * @desc    Obtener stock por artículo
 * @access  Private
 */
router.get('/by-article/:articleId', authenticate, getStockByArticle);

/**
 * @route   GET /api/stock/by-warehouse/:warehouseId
 * @desc    Obtener stock por almacén
 * @access  Private
 */
router.get('/by-warehouse/:warehouseId', authenticate, getStockByWarehouse);

/**
 * @route   POST /api/stock/adjust
 * @desc    Ajustar stock (entrada o salida manual)
 * @access  Private (Manager/Admin)
 */
router.post('/adjust', authenticate, authorize('admin', 'manager'), stockAdjustmentValidation, adjustStock);

/**
 * @route   POST /api/stock/transfer
 * @desc    Transferir stock entre almacenes
 * @access  Private (Manager/Admin)
 */
router.post('/transfer', authenticate, authorize('admin', 'manager'), stockTransferValidation, transferStock);

/**
 * @route   POST /api/stock/:id/reserve
 * @desc    Reservar stock
 * @access  Private
 */
router.post('/:id/reserve', authenticate, reserveStock);

/**
 * @route   POST /api/stock/:id/unreserve
 * @desc    Liberar stock reservado
 * @access  Private
 */
router.post('/:id/unreserve', authenticate, unreserveStock);

/**
 * @route   GET /api/stock
 * @desc    Obtener todo el stock (con filtros y paginación)
 * @access  Private
 */
router.get('/', authenticate, getStock);

/**
 * @route   GET /api/stock/:id
 * @desc    Obtener stock por ID
 * @access  Private
 */
router.get('/:id', authenticate, getStockById);

module.exports = router;
