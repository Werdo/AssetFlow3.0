const { Article, Family } = require('../models');
const { body, validationResult } = require('express-validator');

/**
 * Validaciones para crear/actualizar artículos
 */
const articleValidation = [
  body('code').trim().notEmpty().withMessage('Code is required'),
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('family').isMongoId().withMessage('Valid family ID is required'),
  body('costPrice').optional().isFloat({ min: 0 }).withMessage('Cost price must be >= 0'),
  body('salePrice').optional().isFloat({ min: 0 }).withMessage('Sale price must be >= 0')
];

/**
 * Obtener todos los artículos
 * GET /api/articles
 */
const getArticles = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      search = '',
      family = '',
      active = '',
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Construir query
    const query = {};

    if (search) {
      query.$or = [
        { code: { $regex: search, $options: 'i' } },
        { name: { $regex: search, $options: 'i' } },
        { barcode: { $regex: search, $options: 'i' } }
      ];
    }

    if (family) query.family = family;
    if (active !== '') query.active = active === 'true';

    // Paginación
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

    const [articles, total] = await Promise.all([
      Article.find(query)
        .populate('family', 'code name')
        .populate('createdBy', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit)),
      Article.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: {
        articles,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    console.error('GetArticles error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching articles',
      error: error.message
    });
  }
};

/**
 * Obtener artículo por ID
 * GET /api/articles/:id
 */
const getArticleById = async (req, res) => {
  try {
    const article = await Article.findById(req.params.id)
      .populate('family')
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email');

    if (!article) {
      return res.status(404).json({
        success: false,
        message: 'Article not found'
      });
    }

    res.json({
      success: true,
      data: { article }
    });
  } catch (error) {
    console.error('GetArticleById error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching article',
      error: error.message
    });
  }
};

/**
 * Crear nuevo artículo
 * POST /api/articles
 */
const createArticle = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    // Verificar si el código ya existe
    const existingArticle = await Article.findOne({ code: req.body.code });
    if (existingArticle) {
      return res.status(400).json({
        success: false,
        message: 'Article code already exists'
      });
    }

    // Verificar que la familia existe
    const family = await Family.findById(req.body.family);
    if (!family) {
      return res.status(400).json({
        success: false,
        message: 'Family not found'
      });
    }

    const article = new Article({
      ...req.body,
      createdBy: req.userId
    });

    await article.save();

    const populatedArticle = await Article.findById(article._id)
      .populate('family', 'code name')
      .populate('createdBy', 'name email');

    res.status(201).json({
      success: true,
      message: 'Article created successfully',
      data: { article: populatedArticle }
    });
  } catch (error) {
    console.error('CreateArticle error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating article',
      error: error.message
    });
  }
};

/**
 * Actualizar artículo
 * PUT /api/articles/:id
 */
const updateArticle = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const article = await Article.findById(req.params.id);
    if (!article) {
      return res.status(404).json({
        success: false,
        message: 'Article not found'
      });
    }

    // Verificar código único si se está cambiando
    if (req.body.code && req.body.code !== article.code) {
      const existingArticle = await Article.findOne({ code: req.body.code });
      if (existingArticle) {
        return res.status(400).json({
          success: false,
          message: 'Article code already exists'
        });
      }
    }

    // Actualizar campos
    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined) {
        article[key] = req.body[key];
      }
    });

    article.updatedBy = req.userId;
    await article.save();

    const updatedArticle = await Article.findById(article._id)
      .populate('family', 'code name')
      .populate('updatedBy', 'name email');

    res.json({
      success: true,
      message: 'Article updated successfully',
      data: { article: updatedArticle }
    });
  } catch (error) {
    console.error('UpdateArticle error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating article',
      error: error.message
    });
  }
};

/**
 * Eliminar artículo (soft delete)
 * DELETE /api/articles/:id
 */
const deleteArticle = async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);
    if (!article) {
      return res.status(404).json({
        success: false,
        message: 'Article not found'
      });
    }

    // Soft delete: marcar como inactivo
    article.active = false;
    article.updatedBy = req.userId;
    await article.save();

    res.json({
      success: true,
      message: 'Article deleted successfully'
    });
  } catch (error) {
    console.error('DeleteArticle error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting article',
      error: error.message
    });
  }
};

/**
 * Obtener artículos con bajo stock
 * GET /api/articles/low-stock
 */
const getLowStockArticles = async (req, res) => {
  try {
    const articles = await Article.find({ active: true })
      .populate('family', 'code name');

    // Aquí necesitarías calcular el stock actual desde el modelo Stock
    // Por ahora retornamos artículos activos
    const lowStock = articles.filter(article => {
      // Lógica de bajo stock - integrar con Stock model
      return article.minimumStock > 0;
    });

    res.json({
      success: true,
      data: { articles: lowStock, count: lowStock.length }
    });
  } catch (error) {
    console.error('GetLowStockArticles error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching low stock articles',
      error: error.message
    });
  }
};

module.exports = {
  getArticles,
  getArticleById,
  createArticle,
  updateArticle,
  deleteArticle,
  getLowStockArticles,
  articleValidation
};
