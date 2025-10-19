const express = require('express');
const router = express.Router();

const {
  getArticles,
  getArticleById,
  createArticle,
  updateArticle,
  deleteArticle,
  getLowStockArticles,
  articleValidation
} = require('../controllers/articleController');

const { authenticate, authorize } = require('../middleware/auth');

/**
 * @route   GET /api/articles/low-stock
 * @desc    Obtener artículos con bajo stock
 * @access  Private
 */
router.get('/low-stock', authenticate, getLowStockArticles);

/**
 * @route   GET /api/articles
 * @desc    Obtener todos los artículos (con filtros y paginación)
 * @access  Private
 */
router.get('/', authenticate, getArticles);

/**
 * @route   GET /api/articles/:id
 * @desc    Obtener artículo por ID
 * @access  Private
 */
router.get('/:id', authenticate, getArticleById);

/**
 * @route   POST /api/articles
 * @desc    Crear nuevo artículo
 * @access  Private (Manager/Admin)
 */
router.post('/', authenticate, authorize('admin', 'manager'), articleValidation, createArticle);

/**
 * @route   PUT /api/articles/:id
 * @desc    Actualizar artículo
 * @access  Private (Manager/Admin)
 */
router.put('/:id', authenticate, authorize('admin', 'manager'), articleValidation, updateArticle);

/**
 * @route   DELETE /api/articles/:id
 * @desc    Eliminar artículo (soft delete)
 * @access  Private (Admin only)
 */
router.delete('/:id', authenticate, authorize('admin'), deleteArticle);

module.exports = router;
