const { Lot, Article, Warehouse } = require('../models');
const { body, validationResult } = require('express-validator');

/**
 * Validaciones para crear/actualizar lotes
 */
const lotValidation = [
  body('lotNumber').trim().notEmpty().withMessage('Lot number is required'),
  body('article').isMongoId().withMessage('Valid article ID is required'),
  body('warehouse').isMongoId().withMessage('Valid warehouse ID is required'),
  body('initialQuantity').isFloat({ min: 0.01 }).withMessage('Initial quantity must be > 0'),
  body('receivedDate').optional().isISO8601().withMessage('Valid received date is required'),
  body('expirationDate').optional().isISO8601().withMessage('Valid expiration date is required')
];

/**
 * Obtener todos los lotes
 * GET /api/lots
 */
const getLots = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      search = '',
      article = '',
      warehouse = '',
      status = '',
      sortBy = 'receivedDate',
      sortOrder = 'desc'
    } = req.query;

    // Construir query
    const query = {};

    if (search) {
      query.$or = [
        { lotNumber: { $regex: search, $options: 'i' } },
        { batchNumber: { $regex: search, $options: 'i' } }
      ];
    }

    if (article) query.article = article;
    if (warehouse) query.warehouse = warehouse;
    if (status) query.status = status;

    // Paginación
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

    const [lots, total] = await Promise.all([
      Lot.find(query)
        .populate('article', 'code name')
        .populate('warehouse', 'code name')
        .populate('createdBy', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit)),
      Lot.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: {
        lots,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    console.error('GetLots error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching lots',
      error: error.message
    });
  }
};

/**
 * Obtener lote por ID
 * GET /api/lots/:id
 */
const getLotById = async (req, res) => {
  try {
    const lot = await Lot.findById(req.params.id)
      .populate('article')
      .populate('warehouse')
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email');

    if (!lot) {
      return res.status(404).json({
        success: false,
        message: 'Lot not found'
      });
    }

    res.json({
      success: true,
      data: { lot }
    });
  } catch (error) {
    console.error('GetLotById error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching lot',
      error: error.message
    });
  }
};

/**
 * Crear nuevo lote
 * POST /api/lots
 */
const createLot = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    // Verificar si el número de lote ya existe
    const existingLot = await Lot.findOne({ lotNumber: req.body.lotNumber });
    if (existingLot) {
      return res.status(400).json({
        success: false,
        message: 'Lot number already exists'
      });
    }

    // Verificar que el artículo existe
    const article = await Article.findById(req.body.article);
    if (!article) {
      return res.status(404).json({
        success: false,
        message: 'Article not found'
      });
    }

    // Verificar que el almacén existe
    const warehouse = await Warehouse.findById(req.body.warehouse);
    if (!warehouse) {
      return res.status(404).json({
        success: false,
        message: 'Warehouse not found'
      });
    }

    const lot = new Lot({
      ...req.body,
      currentQuantity: req.body.initialQuantity,
      createdBy: req.userId
    });

    await lot.save();

    const populatedLot = await Lot.findById(lot._id)
      .populate('article', 'code name')
      .populate('warehouse', 'code name')
      .populate('createdBy', 'name email');

    res.status(201).json({
      success: true,
      message: 'Lot created successfully',
      data: { lot: populatedLot }
    });
  } catch (error) {
    console.error('CreateLot error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating lot',
      error: error.message
    });
  }
};

/**
 * Actualizar lote
 * PUT /api/lots/:id
 */
const updateLot = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const lot = await Lot.findById(req.params.id);
    if (!lot) {
      return res.status(404).json({
        success: false,
        message: 'Lot not found'
      });
    }

    // Verificar número de lote único si se está cambiando
    if (req.body.lotNumber && req.body.lotNumber !== lot.lotNumber) {
      const existingLot = await Lot.findOne({ lotNumber: req.body.lotNumber });
      if (existingLot) {
        return res.status(400).json({
          success: false,
          message: 'Lot number already exists'
        });
      }
    }

    // Actualizar campos
    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined && key !== 'createdBy' && key !== 'initialQuantity') {
        lot[key] = req.body[key];
      }
    });

    lot.updatedBy = req.userId;
    await lot.save();

    const updatedLot = await Lot.findById(lot._id)
      .populate('article', 'code name')
      .populate('warehouse', 'code name')
      .populate('updatedBy', 'name email');

    res.json({
      success: true,
      message: 'Lot updated successfully',
      data: { lot: updatedLot }
    });
  } catch (error) {
    console.error('UpdateLot error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating lot',
      error: error.message
    });
  }
};

/**
 * Obtener lotes por artículo
 * GET /api/lots/by-article/:articleId
 */
const getLotsByArticle = async (req, res) => {
  try {
    const article = await Article.findById(req.params.articleId);
    if (!article) {
      return res.status(404).json({
        success: false,
        message: 'Article not found'
      });
    }

    const lots = await Lot.find({
      article: req.params.articleId,
      currentQuantity: { $gt: 0 }
    })
      .populate('warehouse', 'code name')
      .sort({ receivedDate: 1, expirationDate: 1 });

    const totalQuantity = lots.reduce((sum, lot) => sum + lot.currentQuantity, 0);
    const activeLots = lots.filter(lot => lot.status === 'active').length;
    const expiringLots = lots.filter(lot => lot.isExpiringSoon()).length;
    const expiredLots = lots.filter(lot => lot.isExpired()).length;

    res.json({
      success: true,
      data: {
        article: {
          _id: article._id,
          code: article.code,
          name: article.name
        },
        lots,
        summary: {
          totalQuantity,
          activeLots,
          expiringLots,
          expiredLots
        }
      }
    });
  } catch (error) {
    console.error('GetLotsByArticle error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching lots by article',
      error: error.message
    });
  }
};

/**
 * Obtener lotes próximos a expirar
 * GET /api/lots/expiring-soon
 */
const getExpiringSoonLots = async (req, res) => {
  try {
    const { days = 30 } = req.query;

    const lots = await Lot.find({
      status: 'active',
      currentQuantity: { $gt: 0 },
      expirationDate: { $exists: true }
    })
      .populate('article', 'code name')
      .populate('warehouse', 'code name')
      .sort({ expirationDate: 1 });

    // Filtrar lotes próximos a expirar
    const expiringSoon = lots.filter(lot => {
      if (!lot.expirationDate) return false;
      const daysUntilExpiration = Math.ceil((lot.expirationDate - new Date()) / (1000 * 60 * 60 * 24));
      return daysUntilExpiration > 0 && daysUntilExpiration <= parseInt(days);
    });

    res.json({
      success: true,
      data: {
        lots: expiringSoon,
        count: expiringSoon.length,
        daysThreshold: parseInt(days)
      }
    });
  } catch (error) {
    console.error('GetExpiringSoonLots error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching expiring lots',
      error: error.message
    });
  }
};

/**
 * Obtener lote más antiguo disponible (FIFO)
 * GET /api/lots/oldest-available/:articleId
 */
const getOldestAvailable = async (req, res) => {
  try {
    const { warehouseId } = req.query;

    const lot = await Lot.getOldestAvailable(req.params.articleId, warehouseId);

    if (!lot) {
      return res.status(404).json({
        success: false,
        message: 'No available lot found for this article'
      });
    }

    const populatedLot = await Lot.findById(lot._id)
      .populate('article', 'code name')
      .populate('warehouse', 'code name');

    res.json({
      success: true,
      data: { lot: populatedLot }
    });
  } catch (error) {
    console.error('GetOldestAvailable error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching oldest available lot',
      error: error.message
    });
  }
};

/**
 * Bloquear/desbloquear lote
 * PATCH /api/lots/:id/block
 */
const toggleBlockLot = async (req, res) => {
  try {
    const { blocked, reason } = req.body;

    if (typeof blocked !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'Blocked status is required'
      });
    }

    const lot = await Lot.findById(req.params.id);
    if (!lot) {
      return res.status(404).json({
        success: false,
        message: 'Lot not found'
      });
    }

    lot.blocked = blocked;
    if (blocked && reason) {
      lot.blockReason = reason;
    } else if (!blocked) {
      lot.blockReason = undefined;
    }
    lot.updatedBy = req.userId;

    await lot.save();

    const updatedLot = await Lot.findById(lot._id)
      .populate('article', 'code name')
      .populate('warehouse', 'code name');

    res.json({
      success: true,
      message: `Lot ${blocked ? 'blocked' : 'unblocked'} successfully`,
      data: { lot: updatedLot }
    });
  } catch (error) {
    console.error('ToggleBlockLot error:', error);
    res.status(500).json({
      success: false,
      message: 'Error blocking/unblocking lot',
      error: error.message
    });
  }
};

module.exports = {
  getLots,
  getLotById,
  createLot,
  updateLot,
  getLotsByArticle,
  getExpiringSoonLots,
  getOldestAvailable,
  toggleBlockLot,
  lotValidation
};
