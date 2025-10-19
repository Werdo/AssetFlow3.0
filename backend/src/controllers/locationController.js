const { Location, Warehouse } = require('../models');
const { body, validationResult } = require('express-validator');
const {
  createGetAll,
  createGetById,
  createUpdate,
  createDelete
} = require('./baseController');

/**
 * Validaciones para crear/actualizar ubicaciones
 */
const locationValidation = [
  body('code').trim().notEmpty().withMessage('Code is required'),
  body('warehouse').isMongoId().withMessage('Valid warehouse ID is required'),
  body('aisle').optional().trim().notEmpty().withMessage('Aisle cannot be empty if provided'),
  body('rack').optional().trim().notEmpty().withMessage('Rack cannot be empty if provided'),
  body('shelf').optional().trim().notEmpty().withMessage('Shelf cannot be empty if provided'),
  body('bin').optional().trim().notEmpty().withMessage('Bin cannot be empty if provided')
];

/**
 * Obtener todas las ubicaciones
 * GET /api/locations
 */
const getLocations = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      search = '',
      warehouse = '',
      active = '',
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Construir query
    const query = {};

    if (search) {
      query.$or = [
        { code: { $regex: search, $options: 'i' } },
        { aisle: { $regex: search, $options: 'i' } },
        { rack: { $regex: search, $options: 'i' } },
        { shelf: { $regex: search, $options: 'i' } },
        { bin: { $regex: search, $options: 'i' } }
      ];
    }

    if (warehouse) query.warehouse = warehouse;
    if (active !== '') query.active = active === 'true';

    // Paginación
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

    const [locations, total] = await Promise.all([
      Location.find(query)
        .populate('warehouse', 'code name')
        .populate('createdBy', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit)),
      Location.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: {
        locations,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    console.error('GetLocations error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching locations',
      error: error.message
    });
  }
};

/**
 * Obtener ubicación por ID
 * GET /api/locations/:id
 */
const getLocationById = createGetById(Location, ['warehouse', 'createdBy', 'updatedBy']);

/**
 * Crear nueva ubicación
 * POST /api/locations
 */
const createLocation = async (req, res) => {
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
    const existingLocation = await Location.findOne({ code: req.body.code });
    if (existingLocation) {
      return res.status(400).json({
        success: false,
        message: 'Location code already exists'
      });
    }

    // Verificar que el almacén existe
    const warehouse = await Warehouse.findById(req.body.warehouse);
    if (!warehouse) {
      return res.status(400).json({
        success: false,
        message: 'Warehouse not found'
      });
    }

    const location = new Location({
      ...req.body,
      createdBy: req.userId
    });

    await location.save();

    const populatedLocation = await Location.findById(location._id)
      .populate('warehouse', 'code name')
      .populate('createdBy', 'name email');

    res.status(201).json({
      success: true,
      message: 'Location created successfully',
      data: { location: populatedLocation }
    });
  } catch (error) {
    console.error('CreateLocation error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating location',
      error: error.message
    });
  }
};

/**
 * Actualizar ubicación
 * PUT /api/locations/:id
 */
const updateLocation = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const location = await Location.findById(req.params.id);
    if (!location) {
      return res.status(404).json({
        success: false,
        message: 'Location not found'
      });
    }

    // Verificar código único si se está cambiando
    if (req.body.code && req.body.code !== location.code) {
      const existingLocation = await Location.findOne({ code: req.body.code });
      if (existingLocation) {
        return res.status(400).json({
          success: false,
          message: 'Location code already exists'
        });
      }
    }

    // Actualizar campos
    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined && key !== 'createdBy') {
        location[key] = req.body[key];
      }
    });

    location.updatedBy = req.userId;
    await location.save();

    const updatedLocation = await Location.findById(location._id)
      .populate('warehouse', 'code name')
      .populate('updatedBy', 'name email');

    res.json({
      success: true,
      message: 'Location updated successfully',
      data: { location: updatedLocation }
    });
  } catch (error) {
    console.error('UpdateLocation error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating location',
      error: error.message
    });
  }
};

/**
 * Eliminar ubicación (soft delete)
 * DELETE /api/locations/:id
 */
const deleteLocation = createDelete(Location);

module.exports = {
  getLocations,
  getLocationById,
  createLocation,
  updateLocation,
  deleteLocation,
  locationValidation
};
