const { Deposit, Client } = require('../models');
const { body, validationResult } = require('express-validator');

/**
 * Validaciones para crear/actualizar ingresos
 */
const depositValidation = [
  body('depositNumber').trim().notEmpty().withMessage('Deposit number is required'),
  body('client').isMongoId().withMessage('Valid client ID is required'),
  body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be > 0'),
  body('paymentMethod').isIn(['cash', 'transfer', 'check', 'card', 'other']).withMessage('Invalid payment method'),
  body('depositDate').optional().isISO8601().withMessage('Valid deposit date is required')
];

/**
 * Obtener todos los ingresos
 * GET /api/deposits
 */
const getDeposits = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      search = '',
      client = '',
      paymentMethod = '',
      status = '',
      dateFrom = '',
      dateTo = '',
      sortBy = 'depositDate',
      sortOrder = 'desc'
    } = req.query;

    // Construir query
    const query = {};

    if (search) {
      query.$or = [
        { depositNumber: { $regex: search, $options: 'i' } },
        { referenceNumber: { $regex: search, $options: 'i' } }
      ];
    }

    if (client) query.client = client;
    if (paymentMethod) query.paymentMethod = paymentMethod;
    if (status) query.status = status;

    // Filtro de fechas
    if (dateFrom || dateTo) {
      query.depositDate = {};
      if (dateFrom) query.depositDate.$gte = new Date(dateFrom);
      if (dateTo) query.depositDate.$lte = new Date(dateTo);
    }

    // Paginación
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

    const [deposits, total] = await Promise.all([
      Deposit.find(query)
        .populate('client', 'code name')
        .populate('createdBy', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit)),
      Deposit.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: {
        deposits,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    console.error('GetDeposits error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching deposits',
      error: error.message
    });
  }
};

/**
 * Obtener ingreso por ID
 * GET /api/deposits/:id
 */
const getDepositById = async (req, res) => {
  try {
    const deposit = await Deposit.findById(req.params.id)
      .populate('client')
      .populate('createdBy', 'name email')
      .populate('verifiedBy', 'name email')
      .populate('updatedBy', 'name email');

    if (!deposit) {
      return res.status(404).json({
        success: false,
        message: 'Deposit not found'
      });
    }

    res.json({
      success: true,
      data: { deposit }
    });
  } catch (error) {
    console.error('GetDepositById error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching deposit',
      error: error.message
    });
  }
};

/**
 * Crear nuevo ingreso
 * POST /api/deposits
 */
const createDeposit = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    // Verificar si el número de ingreso ya existe
    const existingDeposit = await Deposit.findOne({
      depositNumber: req.body.depositNumber
    });
    if (existingDeposit) {
      return res.status(400).json({
        success: false,
        message: 'Deposit number already exists'
      });
    }

    // Verificar que el cliente existe
    const client = await Client.findById(req.body.client);
    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Client not found'
      });
    }

    const deposit = new Deposit({
      ...req.body,
      createdBy: req.userId
    });

    await deposit.save();

    const populatedDeposit = await Deposit.findById(deposit._id)
      .populate('client', 'code name')
      .populate('createdBy', 'name email');

    res.status(201).json({
      success: true,
      message: 'Deposit created successfully',
      data: { deposit: populatedDeposit }
    });
  } catch (error) {
    console.error('CreateDeposit error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating deposit',
      error: error.message
    });
  }
};

/**
 * Actualizar ingreso
 * PUT /api/deposits/:id
 */
const updateDeposit = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const deposit = await Deposit.findById(req.params.id);
    if (!deposit) {
      return res.status(404).json({
        success: false,
        message: 'Deposit not found'
      });
    }

    // No permitir editar ingresos verificados o cancelados
    if (['verified', 'cancelled'].includes(deposit.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot update deposit with status: ${deposit.status}`
      });
    }

    // Verificar número de ingreso único si se está cambiando
    if (req.body.depositNumber && req.body.depositNumber !== deposit.depositNumber) {
      const existingDeposit = await Deposit.findOne({
        depositNumber: req.body.depositNumber
      });
      if (existingDeposit) {
        return res.status(400).json({
          success: false,
          message: 'Deposit number already exists'
        });
      }
    }

    // Actualizar campos
    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined && key !== 'createdBy' && key !== 'status') {
        deposit[key] = req.body[key];
      }
    });

    deposit.updatedBy = req.userId;
    await deposit.save();

    const updatedDeposit = await Deposit.findById(deposit._id)
      .populate('client', 'code name')
      .populate('updatedBy', 'name email');

    res.json({
      success: true,
      message: 'Deposit updated successfully',
      data: { deposit: updatedDeposit }
    });
  } catch (error) {
    console.error('UpdateDeposit error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating deposit',
      error: error.message
    });
  }
};

/**
 * Verificar ingreso
 * POST /api/deposits/:id/verify
 */
const verifyDeposit = async (req, res) => {
  try {
    const deposit = await Deposit.findById(req.params.id);
    if (!deposit) {
      return res.status(404).json({
        success: false,
        message: 'Deposit not found'
      });
    }

    if (deposit.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Only pending deposits can be verified'
      });
    }

    deposit.status = 'verified';
    deposit.verifiedBy = req.userId;
    deposit.verificationDate = new Date();
    deposit.updatedBy = req.userId;

    await deposit.save();

    const updatedDeposit = await Deposit.findById(deposit._id)
      .populate('client', 'code name')
      .populate('verifiedBy', 'name email');

    res.json({
      success: true,
      message: 'Deposit verified successfully',
      data: { deposit: updatedDeposit }
    });
  } catch (error) {
    console.error('VerifyDeposit error:', error);
    res.status(500).json({
      success: false,
      message: 'Error verifying deposit',
      error: error.message
    });
  }
};

/**
 * Cancelar ingreso
 * POST /api/deposits/:id/cancel
 */
const cancelDeposit = async (req, res) => {
  try {
    const { reason } = req.body;

    const deposit = await Deposit.findById(req.params.id);
    if (!deposit) {
      return res.status(404).json({
        success: false,
        message: 'Deposit not found'
      });
    }

    deposit.status = 'cancelled';
    if (reason) {
      deposit.notes = (deposit.notes ? deposit.notes + '\n' : '') + `Cancelled: ${reason}`;
    }
    deposit.updatedBy = req.userId;

    await deposit.save();

    const cancelledDeposit = await Deposit.findById(deposit._id)
      .populate('client', 'code name');

    res.json({
      success: true,
      message: 'Deposit cancelled successfully',
      data: { deposit: cancelledDeposit }
    });
  } catch (error) {
    console.error('CancelDeposit error:', error);
    res.status(500).json({
      success: false,
      message: 'Error cancelling deposit',
      error: error.message
    });
  }
};

/**
 * Obtener ingresos por cliente
 * GET /api/deposits/by-client/:clientId
 */
const getDepositsByClient = async (req, res) => {
  try {
    const client = await Client.findById(req.params.clientId);
    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Client not found'
      });
    }

    const deposits = await Deposit.find({
      client: req.params.clientId
    })
      .populate('createdBy', 'name email')
      .sort({ depositDate: -1 })
      .limit(50);

    const summary = {
      total: deposits.length,
      totalAmount: deposits.reduce((sum, d) => sum + d.amount, 0),
      pending: deposits.filter(d => d.status === 'pending').length,
      verified: deposits.filter(d => d.status === 'verified').length,
      cancelled: deposits.filter(d => d.status === 'cancelled').length,
      pendingAmount: deposits
        .filter(d => d.status === 'pending')
        .reduce((sum, d) => sum + d.amount, 0),
      verifiedAmount: deposits
        .filter(d => d.status === 'verified')
        .reduce((sum, d) => sum + d.amount, 0)
    };

    res.json({
      success: true,
      data: {
        client: {
          _id: client._id,
          code: client.code,
          name: client.name
        },
        deposits,
        summary
      }
    });
  } catch (error) {
    console.error('GetDepositsByClient error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching deposits by client',
      error: error.message
    });
  }
};

/**
 * Obtener resumen de ingresos
 * GET /api/deposits/summary
 */
const getDepositsSummary = async (req, res) => {
  try {
    const { dateFrom, dateTo } = req.query;

    const query = {};
    if (dateFrom || dateTo) {
      query.depositDate = {};
      if (dateFrom) query.depositDate.$gte = new Date(dateFrom);
      if (dateTo) query.depositDate.$lte = new Date(dateTo);
    }

    const deposits = await Deposit.find(query);

    const summary = {
      total: deposits.length,
      totalAmount: deposits.reduce((sum, d) => sum + d.amount, 0),
      byStatus: {
        pending: {
          count: deposits.filter(d => d.status === 'pending').length,
          amount: deposits
            .filter(d => d.status === 'pending')
            .reduce((sum, d) => sum + d.amount, 0)
        },
        verified: {
          count: deposits.filter(d => d.status === 'verified').length,
          amount: deposits
            .filter(d => d.status === 'verified')
            .reduce((sum, d) => sum + d.amount, 0)
        },
        cancelled: {
          count: deposits.filter(d => d.status === 'cancelled').length,
          amount: deposits
            .filter(d => d.status === 'cancelled')
            .reduce((sum, d) => sum + d.amount, 0)
        }
      },
      byPaymentMethod: {
        cash: deposits
          .filter(d => d.paymentMethod === 'cash' && d.status === 'verified')
          .reduce((sum, d) => sum + d.amount, 0),
        transfer: deposits
          .filter(d => d.paymentMethod === 'transfer' && d.status === 'verified')
          .reduce((sum, d) => sum + d.amount, 0),
        check: deposits
          .filter(d => d.paymentMethod === 'check' && d.status === 'verified')
          .reduce((sum, d) => sum + d.amount, 0),
        card: deposits
          .filter(d => d.paymentMethod === 'card' && d.status === 'verified')
          .reduce((sum, d) => sum + d.amount, 0),
        other: deposits
          .filter(d => d.paymentMethod === 'other' && d.status === 'verified')
          .reduce((sum, d) => sum + d.amount, 0)
      }
    };

    res.json({
      success: true,
      data: { summary }
    });
  } catch (error) {
    console.error('GetDepositsSummary error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching deposits summary',
      error: error.message
    });
  }
};

module.exports = {
  getDeposits,
  getDepositById,
  createDeposit,
  updateDeposit,
  verifyDeposit,
  cancelDeposit,
  getDepositsByClient,
  getDepositsSummary,
  depositValidation
};
