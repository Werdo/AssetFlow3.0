const { Family } = require('../models');
const { body, validationResult } = require('express-validator');
const {
  createGetAll,
  createGetById,
  createCreate,
  createUpdate,
  createDelete
} = require('./baseController');

/**
 * Validaciones para crear/actualizar familias
 */
const familyValidation = [
  body('code').trim().notEmpty().withMessage('Code is required'),
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('parent').optional().isMongoId().withMessage('Valid parent ID is required')
];

/**
 * Obtener todas las familias
 * GET /api/families
 */
const getFamilies = createGetAll(Family, ['parent', 'createdBy']);

/**
 * Obtener familia por ID
 * GET /api/families/:id
 */
const getFamilyById = createGetById(Family, ['parent', 'children', 'createdBy', 'updatedBy']);

/**
 * Crear nueva familia
 * POST /api/families
 */
const createFamily = async (req, res) => {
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
    const existingFamily = await Family.findOne({ code: req.body.code });
    if (existingFamily) {
      return res.status(400).json({
        success: false,
        message: 'Family code already exists'
      });
    }

    // Verificar que la familia padre existe si se proporciona
    if (req.body.parent) {
      const parentFamily = await Family.findById(req.body.parent);
      if (!parentFamily) {
        return res.status(400).json({
          success: false,
          message: 'Parent family not found'
        });
      }
    }

    const family = new Family({
      ...req.body,
      createdBy: req.userId
    });

    await family.save();

    const populatedFamily = await Family.findById(family._id)
      .populate('parent', 'code name')
      .populate('createdBy', 'name email');

    res.status(201).json({
      success: true,
      message: 'Family created successfully',
      data: { family: populatedFamily }
    });
  } catch (error) {
    console.error('CreateFamily error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating family',
      error: error.message
    });
  }
};

/**
 * Actualizar familia
 * PUT /api/families/:id
 */
const updateFamily = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const family = await Family.findById(req.params.id);
    if (!family) {
      return res.status(404).json({
        success: false,
        message: 'Family not found'
      });
    }

    // Verificar código único si se está cambiando
    if (req.body.code && req.body.code !== family.code) {
      const existingFamily = await Family.findOne({ code: req.body.code });
      if (existingFamily) {
        return res.status(400).json({
          success: false,
          message: 'Family code already exists'
        });
      }
    }

    // Verificar que no se establezca como su propio padre
    if (req.body.parent && req.body.parent === req.params.id) {
      return res.status(400).json({
        success: false,
        message: 'Family cannot be its own parent'
      });
    }

    // Actualizar campos
    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined && key !== 'createdBy') {
        family[key] = req.body[key];
      }
    });

    family.updatedBy = req.userId;
    await family.save();

    const updatedFamily = await Family.findById(family._id)
      .populate('parent', 'code name')
      .populate('updatedBy', 'name email');

    res.json({
      success: true,
      message: 'Family updated successfully',
      data: { family: updatedFamily }
    });
  } catch (error) {
    console.error('UpdateFamily error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating family',
      error: error.message
    });
  }
};

/**
 * Eliminar familia (soft delete)
 * DELETE /api/families/:id
 */
const deleteFamily = createDelete(Family);

/**
 * Obtener árbol jerárquico de familias
 * GET /api/families/tree
 */
const getFamilyTree = async (req, res) => {
  try {
    const families = await Family.find({ active: true })
      .populate('parent', 'code name')
      .populate('children', 'code name')
      .sort({ code: 1 });

    // Construir árbol jerárquico
    const rootFamilies = families.filter(f => !f.parent);

    const buildTree = (parentId) => {
      return families
        .filter(f => f.parent && f.parent._id.toString() === parentId.toString())
        .map(f => ({
          ...f.toObject(),
          children: buildTree(f._id)
        }));
    };

    const tree = rootFamilies.map(f => ({
      ...f.toObject(),
      children: buildTree(f._id)
    }));

    res.json({
      success: true,
      data: { tree, total: families.length }
    });
  } catch (error) {
    console.error('GetFamilyTree error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching family tree',
      error: error.message
    });
  }
};

module.exports = {
  getFamilies,
  getFamilyById,
  createFamily,
  updateFamily,
  deleteFamily,
  getFamilyTree,
  familyValidation
};
