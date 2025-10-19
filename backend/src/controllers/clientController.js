const { Client } = require('../models');
const { body, validationResult } = require('express-validator');
const {
  createGetAll,
  createGetById,
  createCreate,
  createUpdate,
  createDelete
} = require('./baseController');

/**
 * Validaciones para crear/actualizar clientes
 */
const clientValidation = [
  body('code').trim().notEmpty().withMessage('Code is required'),
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('taxId').trim().notEmpty().withMessage('Tax ID is required'),
  body('email').optional().isEmail().withMessage('Valid email is required'),
  body('phone').optional().trim().notEmpty().withMessage('Phone cannot be empty if provided'),
  body('creditLimit').optional().isFloat({ min: 0 }).withMessage('Credit limit must be >= 0'),
  body('paymentTermDays').optional().isInt({ min: 0 }).withMessage('Payment term days must be >= 0')
];

/**
 * Obtener todos los clientes
 * GET /api/clients
 */
const getClients = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      search = '',
      active = '',
      type = '',
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Construir query
    const query = {};

    if (search) {
      query.$or = [
        { code: { $regex: search, $options: 'i' } },
        { name: { $regex: search, $options: 'i' } },
        { taxId: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }

    if (type) query.type = type;
    if (active !== '') query.active = active === 'true';

    // Paginación
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

    const [clients, total] = await Promise.all([
      Client.find(query)
        .populate('createdBy', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit)),
      Client.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: {
        clients,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    console.error('GetClients error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching clients',
      error: error.message
    });
  }
};

/**
 * Obtener cliente por ID
 * GET /api/clients/:id
 */
const getClientById = createGetById(Client, ['createdBy', 'updatedBy']);

/**
 * Crear nuevo cliente
 * POST /api/clients
 */
const createClient = async (req, res) => {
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
    const existingClient = await Client.findOne({ code: req.body.code });
    if (existingClient) {
      return res.status(400).json({
        success: false,
        message: 'Client code already exists'
      });
    }

    // Verificar si el taxId ya existe
    const existingTaxId = await Client.findOne({ taxId: req.body.taxId });
    if (existingTaxId) {
      return res.status(400).json({
        success: false,
        message: 'Client with this Tax ID already exists'
      });
    }

    const client = new Client({
      ...req.body,
      createdBy: req.userId
    });

    await client.save();

    const populatedClient = await Client.findById(client._id)
      .populate('createdBy', 'name email');

    res.status(201).json({
      success: true,
      message: 'Client created successfully',
      data: { client: populatedClient }
    });
  } catch (error) {
    console.error('CreateClient error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating client',
      error: error.message
    });
  }
};

/**
 * Actualizar cliente
 * PUT /api/clients/:id
 */
const updateClient = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const client = await Client.findById(req.params.id);
    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Client not found'
      });
    }

    // Verificar código único si se está cambiando
    if (req.body.code && req.body.code !== client.code) {
      const existingClient = await Client.findOne({ code: req.body.code });
      if (existingClient) {
        return res.status(400).json({
          success: false,
          message: 'Client code already exists'
        });
      }
    }

    // Verificar taxId único si se está cambiando
    if (req.body.taxId && req.body.taxId !== client.taxId) {
      const existingTaxId = await Client.findOne({ taxId: req.body.taxId });
      if (existingTaxId) {
        return res.status(400).json({
          success: false,
          message: 'Client with this Tax ID already exists'
        });
      }
    }

    // Actualizar campos
    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined && key !== 'createdBy') {
        client[key] = req.body[key];
      }
    });

    client.updatedBy = req.userId;
    await client.save();

    const updatedClient = await Client.findById(client._id)
      .populate('updatedBy', 'name email');

    res.json({
      success: true,
      message: 'Client updated successfully',
      data: { client: updatedClient }
    });
  } catch (error) {
    console.error('UpdateClient error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating client',
      error: error.message
    });
  }
};

/**
 * Eliminar cliente (soft delete)
 * DELETE /api/clients/:id
 */
const deleteClient = createDelete(Client);

/**
 * Obtener estadísticas del cliente
 * GET /api/clients/:id/stats
 */
const getClientStats = async (req, res) => {
  try {
    const client = await Client.findById(req.params.id);
    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Client not found'
      });
    }

    // Aquí se integrarían con los modelos de Invoice, DeliveryNote, etc.
    // Por ahora devolvemos estructura básica
    const stats = {
      totalInvoices: 0,
      totalRevenue: 0,
      pendingPayments: 0,
      deliveryNotes: 0,
      creditAvailable: client.creditLimit - client.currentDebt,
      debtPercentage: client.creditLimit > 0 ? (client.currentDebt / client.creditLimit) * 100 : 0
    };

    res.json({
      success: true,
      data: { stats }
    });
  } catch (error) {
    console.error('GetClientStats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching client statistics',
      error: error.message
    });
  }
};

module.exports = {
  getClients,
  getClientById,
  createClient,
  updateClient,
  deleteClient,
  getClientStats,
  clientValidation
};
