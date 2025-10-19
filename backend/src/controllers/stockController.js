const { Stock, Article, Warehouse, Location } = require('../models');
const { body, validationResult } = require('express-validator');

/**
 * Validaciones para ajuste de stock
 */
const stockAdjustmentValidation = [
  body('article').isMongoId().withMessage('Valid article ID is required'),
  body('warehouse').isMongoId().withMessage('Valid warehouse ID is required'),
  body('location').optional().isMongoId().withMessage('Valid location ID is required'),
  body('quantity').isFloat().withMessage('Valid quantity is required'),
  body('reason').trim().notEmpty().withMessage('Reason is required')
];

/**
 * Validaciones para transferencia de stock
 */
const stockTransferValidation = [
  body('fromWarehouse').isMongoId().withMessage('Valid source warehouse ID is required'),
  body('toWarehouse').isMongoId().withMessage('Valid destination warehouse ID is required'),
  body('article').isMongoId().withMessage('Valid article ID is required'),
  body('quantity').isFloat({ min: 0.01 }).withMessage('Quantity must be > 0'),
  body('fromLocation').optional().isMongoId().withMessage('Valid source location ID is required'),
  body('toLocation').optional().isMongoId().withMessage('Valid destination location ID is required')
];

/**
 * Obtener todo el stock
 * GET /api/stock
 */
const getStock = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      warehouse = '',
      article = '',
      location = '',
      lowStock = '',
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Construir query
    const query = {};

    if (warehouse) query.warehouse = warehouse;
    if (article) query.article = article;
    if (location) query.location = location;

    // Paginación
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

    let stockQuery = Stock.find(query)
      .populate('article', 'code name')
      .populate('warehouse', 'code name')
      .populate('location', 'code aisle rack shelf bin')
      .populate('createdBy', 'name email')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    const [stocks, total] = await Promise.all([
      stockQuery,
      Stock.countDocuments(query)
    ]);

    // Filtrar por bajo stock si se solicita
    let filteredStocks = stocks;
    if (lowStock === 'true') {
      filteredStocks = stocks.filter(stock => {
        return stock.article && stock.article.minimumStock &&
               stock.quantity <= stock.article.minimumStock;
      });
    }

    res.json({
      success: true,
      data: {
        stocks: filteredStocks,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: lowStock === 'true' ? filteredStocks.length : total,
          pages: Math.ceil((lowStock === 'true' ? filteredStocks.length : total) / parseInt(limit))
        }
      }
    });
  } catch (error) {
    console.error('GetStock error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching stock',
      error: error.message
    });
  }
};

/**
 * Obtener stock por ID
 * GET /api/stock/:id
 */
const getStockById = async (req, res) => {
  try {
    const stock = await Stock.findById(req.params.id)
      .populate('article')
      .populate('warehouse')
      .populate('location')
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email');

    if (!stock) {
      return res.status(404).json({
        success: false,
        message: 'Stock not found'
      });
    }

    res.json({
      success: true,
      data: { stock }
    });
  } catch (error) {
    console.error('GetStockById error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching stock',
      error: error.message
    });
  }
};

/**
 * Obtener stock por artículo
 * GET /api/stock/by-article/:articleId
 */
const getStockByArticle = async (req, res) => {
  try {
    const article = await Article.findById(req.params.articleId);
    if (!article) {
      return res.status(404).json({
        success: false,
        message: 'Article not found'
      });
    }

    const stocks = await Stock.find({ article: req.params.articleId })
      .populate('warehouse', 'code name type')
      .populate('location', 'code aisle rack shelf bin')
      .sort({ warehouse: 1, location: 1 });

    const totalQuantity = stocks.reduce((sum, stock) => sum + stock.quantity, 0);
    const totalValue = stocks.reduce((sum, stock) => sum + stock.totalValue, 0);
    const availableQuantity = stocks.reduce((sum, stock) => sum + stock.availableQuantity, 0);
    const reservedQuantity = stocks.reduce((sum, stock) => sum + stock.reservedQuantity, 0);

    res.json({
      success: true,
      data: {
        article: {
          _id: article._id,
          code: article.code,
          name: article.name,
          minimumStock: article.minimumStock,
          reorderPoint: article.reorderPoint
        },
        stocks,
        summary: {
          totalQuantity,
          availableQuantity,
          reservedQuantity,
          totalValue,
          needsReorder: totalQuantity <= article.reorderPoint
        }
      }
    });
  } catch (error) {
    console.error('GetStockByArticle error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching stock by article',
      error: error.message
    });
  }
};

/**
 * Obtener stock por almacén
 * GET /api/stock/by-warehouse/:warehouseId
 */
const getStockByWarehouse = async (req, res) => {
  try {
    const warehouse = await Warehouse.findById(req.params.warehouseId);
    if (!warehouse) {
      return res.status(404).json({
        success: false,
        message: 'Warehouse not found'
      });
    }

    const stocks = await Stock.find({ warehouse: req.params.warehouseId })
      .populate('article', 'code name family')
      .populate('location', 'code aisle rack shelf bin')
      .sort({ 'article.code': 1 });

    const totalArticles = stocks.length;
    const totalQuantity = stocks.reduce((sum, stock) => sum + stock.quantity, 0);
    const totalValue = stocks.reduce((sum, stock) => sum + stock.totalValue, 0);
    const lowStockItems = stocks.filter(stock =>
      stock.article && stock.article.minimumStock &&
      stock.quantity <= stock.article.minimumStock
    ).length;

    res.json({
      success: true,
      data: {
        warehouse: {
          _id: warehouse._id,
          code: warehouse.code,
          name: warehouse.name,
          type: warehouse.type
        },
        stocks,
        summary: {
          totalArticles,
          totalQuantity,
          totalValue,
          lowStockItems
        }
      }
    });
  } catch (error) {
    console.error('GetStockByWarehouse error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching stock by warehouse',
      error: error.message
    });
  }
};

/**
 * Ajustar stock (entrada o salida manual)
 * POST /api/stock/adjust
 */
const adjustStock = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const { article, warehouse, location, quantity, reason, notes } = req.body;

    // Verificar que el artículo existe
    const articleDoc = await Article.findById(article);
    if (!articleDoc) {
      return res.status(404).json({
        success: false,
        message: 'Article not found'
      });
    }

    // Verificar que el almacén existe
    const warehouseDoc = await Warehouse.findById(warehouse);
    if (!warehouseDoc) {
      return res.status(404).json({
        success: false,
        message: 'Warehouse not found'
      });
    }

    // Verificar ubicación si se proporciona
    if (location) {
      const locationDoc = await Location.findById(location);
      if (!locationDoc) {
        return res.status(404).json({
          success: false,
          message: 'Location not found'
        });
      }
      if (locationDoc.warehouse.toString() !== warehouse) {
        return res.status(400).json({
          success: false,
          message: 'Location does not belong to the specified warehouse'
        });
      }
    }

    // Buscar stock existente
    let stock = await Stock.findOne({
      article,
      warehouse,
      location: location || null
    });

    if (stock) {
      // Actualizar stock existente
      const newQuantity = stock.quantity + quantity;

      if (newQuantity < 0) {
        return res.status(400).json({
          success: false,
          message: 'Insufficient stock quantity'
        });
      }

      stock.quantity = newQuantity;
      stock.lastMovementDate = new Date();
      stock.updatedBy = req.userId;

      // Registrar movimiento en historial
      stock.movements.push({
        type: quantity > 0 ? 'in' : 'out',
        quantity: Math.abs(quantity),
        reason,
        notes,
        performedBy: req.userId,
        date: new Date()
      });

      await stock.save();
    } else {
      // Crear nuevo registro de stock
      if (quantity < 0) {
        return res.status(400).json({
          success: false,
          message: 'Cannot create stock with negative quantity'
        });
      }

      stock = new Stock({
        article,
        warehouse,
        location: location || null,
        quantity,
        lastMovementDate: new Date(),
        movements: [{
          type: 'in',
          quantity: quantity,
          reason,
          notes,
          performedBy: req.userId,
          date: new Date()
        }],
        createdBy: req.userId
      });

      await stock.save();
    }

    const populatedStock = await Stock.findById(stock._id)
      .populate('article', 'code name')
      .populate('warehouse', 'code name')
      .populate('location', 'code aisle rack shelf bin')
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email');

    res.status(201).json({
      success: true,
      message: 'Stock adjusted successfully',
      data: { stock: populatedStock }
    });
  } catch (error) {
    console.error('AdjustStock error:', error);
    res.status(500).json({
      success: false,
      message: 'Error adjusting stock',
      error: error.message
    });
  }
};

/**
 * Transferir stock entre almacenes
 * POST /api/stock/transfer
 */
const transferStock = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const {
      fromWarehouse,
      toWarehouse,
      article,
      quantity,
      fromLocation,
      toLocation,
      notes
    } = req.body;

    // Verificar almacenes
    const sourceWarehouse = await Warehouse.findById(fromWarehouse);
    const destWarehouse = await Warehouse.findById(toWarehouse);

    if (!sourceWarehouse || !destWarehouse) {
      return res.status(404).json({
        success: false,
        message: 'Warehouse not found'
      });
    }

    // Verificar artículo
    const articleDoc = await Article.findById(article);
    if (!articleDoc) {
      return res.status(404).json({
        success: false,
        message: 'Article not found'
      });
    }

    // Buscar stock origen
    const sourceStock = await Stock.findOne({
      article,
      warehouse: fromWarehouse,
      location: fromLocation || null
    });

    if (!sourceStock) {
      return res.status(404).json({
        success: false,
        message: 'Source stock not found'
      });
    }

    if (sourceStock.availableQuantity < quantity) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient available stock quantity'
      });
    }

    // Reducir stock origen
    sourceStock.quantity -= quantity;
    sourceStock.lastMovementDate = new Date();
    sourceStock.updatedBy = req.userId;
    sourceStock.movements.push({
      type: 'transfer_out',
      quantity,
      reason: 'transfer',
      notes: `Transfer to ${destWarehouse.name}${notes ? ': ' + notes : ''}`,
      performedBy: req.userId,
      date: new Date()
    });
    await sourceStock.save();

    // Buscar o crear stock destino
    let destStock = await Stock.findOne({
      article,
      warehouse: toWarehouse,
      location: toLocation || null
    });

    if (destStock) {
      destStock.quantity += quantity;
      destStock.lastMovementDate = new Date();
      destStock.updatedBy = req.userId;
      destStock.movements.push({
        type: 'transfer_in',
        quantity,
        reason: 'transfer',
        notes: `Transfer from ${sourceWarehouse.name}${notes ? ': ' + notes : ''}`,
        performedBy: req.userId,
        date: new Date()
      });
      await destStock.save();
    } else {
      destStock = new Stock({
        article,
        warehouse: toWarehouse,
        location: toLocation || null,
        quantity,
        lastMovementDate: new Date(),
        movements: [{
          type: 'transfer_in',
          quantity,
          reason: 'transfer',
          notes: `Transfer from ${sourceWarehouse.name}${notes ? ': ' + notes : ''}`,
          performedBy: req.userId,
          date: new Date()
        }],
        createdBy: req.userId
      });
      await destStock.save();
    }

    const [populatedSource, populatedDest] = await Promise.all([
      Stock.findById(sourceStock._id)
        .populate('article', 'code name')
        .populate('warehouse', 'code name'),
      Stock.findById(destStock._id)
        .populate('article', 'code name')
        .populate('warehouse', 'code name')
    ]);

    res.json({
      success: true,
      message: 'Stock transferred successfully',
      data: {
        source: populatedSource,
        destination: populatedDest
      }
    });
  } catch (error) {
    console.error('TransferStock error:', error);
    res.status(500).json({
      success: false,
      message: 'Error transferring stock',
      error: error.message
    });
  }
};

/**
 * Reservar stock
 * POST /api/stock/:id/reserve
 */
const reserveStock = async (req, res) => {
  try {
    const { quantity } = req.body;

    if (!quantity || quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid quantity is required'
      });
    }

    const stock = await Stock.findById(req.params.id);
    if (!stock) {
      return res.status(404).json({
        success: false,
        message: 'Stock not found'
      });
    }

    if (stock.availableQuantity < quantity) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient available quantity'
      });
    }

    await stock.reserve(quantity);

    const populatedStock = await Stock.findById(stock._id)
      .populate('article', 'code name')
      .populate('warehouse', 'code name')
      .populate('location', 'code');

    res.json({
      success: true,
      message: 'Stock reserved successfully',
      data: { stock: populatedStock }
    });
  } catch (error) {
    console.error('ReserveStock error:', error);
    res.status(500).json({
      success: false,
      message: 'Error reserving stock',
      error: error.message
    });
  }
};

/**
 * Liberar stock reservado
 * POST /api/stock/:id/unreserve
 */
const unreserveStock = async (req, res) => {
  try {
    const { quantity } = req.body;

    if (!quantity || quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid quantity is required'
      });
    }

    const stock = await Stock.findById(req.params.id);
    if (!stock) {
      return res.status(404).json({
        success: false,
        message: 'Stock not found'
      });
    }

    if (stock.reservedQuantity < quantity) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient reserved quantity'
      });
    }

    await stock.unreserve(quantity);

    const populatedStock = await Stock.findById(stock._id)
      .populate('article', 'code name')
      .populate('warehouse', 'code name')
      .populate('location', 'code');

    res.json({
      success: true,
      message: 'Stock unreserved successfully',
      data: { stock: populatedStock }
    });
  } catch (error) {
    console.error('UnreserveStock error:', error);
    res.status(500).json({
      success: false,
      message: 'Error unreserving stock',
      error: error.message
    });
  }
};

module.exports = {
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
};
