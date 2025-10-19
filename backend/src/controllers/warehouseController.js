const { Warehouse, Location } = require('../models');
const { body, validationResult } = require('express-validator');
const {
  createGetAll,
  createGetById,
  createCreate,
  createUpdate,
  createDelete
} = require('./baseController');

/**
 * Validaciones para crear/actualizar almacenes
 */
const warehouseValidation = [
  body('code').trim().notEmpty().withMessage('Code is required'),
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('type').isIn(['central', 'postal_office', 'external']).withMessage('Invalid warehouse type')
];

/**
 * Obtener todos los almacenes
 * GET /api/warehouses
 */
const getWarehouses = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      search = '',
      type = '',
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
        { 'address.city': { $regex: search, $options: 'i' } },
        { 'address.state': { $regex: search, $options: 'i' } }
      ];
    }

    if (type) query.type = type;
    if (active !== '') query.active = active === 'true';

    // Paginación
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

    const [warehouses, total] = await Promise.all([
      Warehouse.find(query)
        .populate('manager', 'name email')
        .populate('createdBy', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit)),
      Warehouse.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: {
        warehouses,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    console.error('GetWarehouses error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching warehouses',
      error: error.message
    });
  }
};

/**
 * Obtener almacén por ID
 * GET /api/warehouses/:id
 */
const getWarehouseById = createGetById(Warehouse, ['manager', 'createdBy', 'updatedBy']);

/**
 * Crear nuevo almacén
 * POST /api/warehouses
 */
const createWarehouse = async (req, res) => {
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
    const existingWarehouse = await Warehouse.findOne({ code: req.body.code });
    if (existingWarehouse) {
      return res.status(400).json({
        success: false,
        message: 'Warehouse code already exists'
      });
    }

    const warehouse = new Warehouse({
      ...req.body,
      createdBy: req.userId
    });

    await warehouse.save();

    const populatedWarehouse = await Warehouse.findById(warehouse._id)
      .populate('manager', 'name email')
      .populate('createdBy', 'name email');

    res.status(201).json({
      success: true,
      message: 'Warehouse created successfully',
      data: { warehouse: populatedWarehouse }
    });
  } catch (error) {
    console.error('CreateWarehouse error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating warehouse',
      error: error.message
    });
  }
};

/**
 * Actualizar almacén
 * PUT /api/warehouses/:id
 */
const updateWarehouse = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const warehouse = await Warehouse.findById(req.params.id);
    if (!warehouse) {
      return res.status(404).json({
        success: false,
        message: 'Warehouse not found'
      });
    }

    // Verificar código único si se está cambiando
    if (req.body.code && req.body.code !== warehouse.code) {
      const existingWarehouse = await Warehouse.findOne({ code: req.body.code });
      if (existingWarehouse) {
        return res.status(400).json({
          success: false,
          message: 'Warehouse code already exists'
        });
      }
    }

    // Actualizar campos
    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined && key !== 'createdBy') {
        warehouse[key] = req.body[key];
      }
    });

    warehouse.updatedBy = req.userId;
    await warehouse.save();

    const updatedWarehouse = await Warehouse.findById(warehouse._id)
      .populate('manager', 'name email')
      .populate('updatedBy', 'name email');

    res.json({
      success: true,
      message: 'Warehouse updated successfully',
      data: { warehouse: updatedWarehouse }
    });
  } catch (error) {
    console.error('UpdateWarehouse error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating warehouse',
      error: error.message
    });
  }
};

/**
 * Eliminar almacén (soft delete)
 * DELETE /api/warehouses/:id
 */
const deleteWarehouse = createDelete(Warehouse);

/**
 * Obtener ubicaciones de un almacén
 * GET /api/warehouses/:id/locations
 */
const getWarehouseLocations = async (req, res) => {
  try {
    const warehouse = await Warehouse.findById(req.params.id);
    if (!warehouse) {
      return res.status(404).json({
        success: false,
        message: 'Warehouse not found'
      });
    }

    const locations = await Location.find({
      warehouse: req.params.id,
      active: true
    }).sort({ aisle: 1, rack: 1, shelf: 1, bin: 1 });

    res.json({
      success: true,
      data: {
        warehouse: {
          _id: warehouse._id,
          code: warehouse.code,
          name: warehouse.name
        },
        locations,
        total: locations.length
      }
    });
  } catch (error) {
    console.error('GetWarehouseLocations error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching warehouse locations',
      error: error.message
    });
  }
};

/**
 * Obtener resumen de stock del almacén
 * GET /api/warehouses/:id/stock-summary
 */
const getWarehouseStockSummary = async (req, res) => {
  try {
    const warehouse = await Warehouse.findById(req.params.id);
    if (!warehouse) {
      return res.status(404).json({
        success: false,
        message: 'Warehouse not found'
      });
    }

    // Aquí se integraría con el modelo Stock
    // Por ahora retornamos estructura básica
    const summary = {
      totalArticles: 0,
      totalQuantity: 0,
      totalValue: 0,
      lowStockItems: 0,
      locationsUsed: 0,
      utilizationPercentage: 0
    };

    res.json({
      success: true,
      data: {
        warehouse: {
          _id: warehouse._id,
          code: warehouse.code,
          name: warehouse.name
        },
        summary
      }
    });
  } catch (error) {
    console.error('GetWarehouseStockSummary error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching warehouse stock summary',
      error: error.message
    });
  }
};

module.exports = {
  getWarehouses,
  getWarehouseById,
  createWarehouse,
  updateWarehouse,
  deleteWarehouse,
  getWarehouseLocations,
  getWarehouseStockSummary,
  warehouseValidation
};
