const { Invoice, Client, Article } = require('../models');
const { body, validationResult } = require('express-validator');

/**
 * Validaciones para crear/actualizar facturas
 */
const invoiceValidation = [
  body('invoiceNumber').trim().notEmpty().withMessage('Invoice number is required'),
  body('client').isMongoId().withMessage('Valid client ID is required'),
  body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
  body('items.*.article').isMongoId().withMessage('Valid article ID is required for each item'),
  body('items.*.quantity').isFloat({ min: 0.01 }).withMessage('Quantity must be > 0 for each item'),
  body('items.*.unitPrice').isFloat({ min: 0 }).withMessage('Unit price must be >= 0 for each item')
];

/**
 * Obtener todas las facturas
 * GET /api/invoices
 */
const getInvoices = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      search = '',
      client = '',
      status = '',
      dateFrom = '',
      dateTo = '',
      sortBy = 'invoiceDate',
      sortOrder = 'desc'
    } = req.query;

    // Construir query
    const query = {};

    if (search) {
      query.$or = [
        { invoiceNumber: { $regex: search, $options: 'i' } },
        { referenceNumber: { $regex: search, $options: 'i' } }
      ];
    }

    if (client) query.client = client;
    if (status) query.status = status;

    // Filtro de fechas
    if (dateFrom || dateTo) {
      query.invoiceDate = {};
      if (dateFrom) query.invoiceDate.$gte = new Date(dateFrom);
      if (dateTo) query.invoiceDate.$lte = new Date(dateTo);
    }

    // Paginación
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

    const [invoices, total] = await Promise.all([
      Invoice.find(query)
        .populate('client', 'code name')
        .populate('items.article', 'code name')
        .populate('createdBy', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit)),
      Invoice.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: {
        invoices,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    console.error('GetInvoices error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching invoices',
      error: error.message
    });
  }
};

/**
 * Obtener factura por ID
 * GET /api/invoices/:id
 */
const getInvoiceById = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
      .populate('client')
      .populate('items.article')
      .populate('deliveryNote')
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email');

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found'
      });
    }

    res.json({
      success: true,
      data: { invoice }
    });
  } catch (error) {
    console.error('GetInvoiceById error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching invoice',
      error: error.message
    });
  }
};

/**
 * Crear nueva factura
 * POST /api/invoices
 */
const createInvoice = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    // Verificar si el número de factura ya existe
    const existingInvoice = await Invoice.findOne({
      invoiceNumber: req.body.invoiceNumber
    });
    if (existingInvoice) {
      return res.status(400).json({
        success: false,
        message: 'Invoice number already exists'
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

    // Verificar que todos los artículos existen y calcular totales
    let subtotal = 0;
    for (const item of req.body.items) {
      const article = await Article.findById(item.article);
      if (!article) {
        return res.status(404).json({
          success: false,
          message: `Article ${item.article} not found`
        });
      }

      const itemSubtotal = item.quantity * item.unitPrice;
      const itemDiscount = item.discount || 0;
      const itemTax = item.taxRate ? (itemSubtotal - itemDiscount) * item.taxRate / 100 : 0;
      subtotal += itemSubtotal;
    }

    const invoice = new Invoice({
      ...req.body,
      createdBy: req.userId
    });

    await invoice.save();

    const populatedInvoice = await Invoice.findById(invoice._id)
      .populate('client', 'code name')
      .populate('items.article', 'code name')
      .populate('createdBy', 'name email');

    res.status(201).json({
      success: true,
      message: 'Invoice created successfully',
      data: { invoice: populatedInvoice }
    });
  } catch (error) {
    console.error('CreateInvoice error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating invoice',
      error: error.message
    });
  }
};

/**
 * Actualizar factura
 * PUT /api/invoices/:id
 */
const updateInvoice = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found'
      });
    }

    // No permitir editar facturas pagadas o canceladas
    if (['paid', 'cancelled'].includes(invoice.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot update invoice with status: ${invoice.status}`
      });
    }

    // Verificar número de factura único si se está cambiando
    if (req.body.invoiceNumber && req.body.invoiceNumber !== invoice.invoiceNumber) {
      const existingInvoice = await Invoice.findOne({
        invoiceNumber: req.body.invoiceNumber
      });
      if (existingInvoice) {
        return res.status(400).json({
          success: false,
          message: 'Invoice number already exists'
        });
      }
    }

    // Actualizar campos
    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined && key !== 'createdBy' && key !== 'status') {
        invoice[key] = req.body[key];
      }
    });

    invoice.updatedBy = req.userId;
    await invoice.save();

    const updatedInvoice = await Invoice.findById(invoice._id)
      .populate('client', 'code name')
      .populate('items.article', 'code name')
      .populate('updatedBy', 'name email');

    res.json({
      success: true,
      message: 'Invoice updated successfully',
      data: { invoice: updatedInvoice }
    });
  } catch (error) {
    console.error('UpdateInvoice error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating invoice',
      error: error.message
    });
  }
};

/**
 * Marcar factura como pagada
 * POST /api/invoices/:id/pay
 */
const payInvoice = async (req, res) => {
  try {
    const { paymentDate, paymentMethod, paymentReference } = req.body;

    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found'
      });
    }

    if (invoice.status === 'paid') {
      return res.status(400).json({
        success: false,
        message: 'Invoice is already paid'
      });
    }

    if (invoice.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Cannot pay cancelled invoice'
      });
    }

    invoice.status = 'paid';
    invoice.paymentDate = paymentDate || new Date();
    if (paymentMethod) invoice.paymentMethod = paymentMethod;
    if (paymentReference) invoice.paymentReference = paymentReference;
    invoice.updatedBy = req.userId;

    await invoice.save();

    const updatedInvoice = await Invoice.findById(invoice._id)
      .populate('client', 'code name')
      .populate('items.article', 'code name');

    res.json({
      success: true,
      message: 'Invoice marked as paid successfully',
      data: { invoice: updatedInvoice }
    });
  } catch (error) {
    console.error('PayInvoice error:', error);
    res.status(500).json({
      success: false,
      message: 'Error paying invoice',
      error: error.message
    });
  }
};

/**
 * Cancelar factura
 * POST /api/invoices/:id/cancel
 */
const cancelInvoice = async (req, res) => {
  try {
    const { reason } = req.body;

    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found'
      });
    }

    if (invoice.status === 'paid') {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel paid invoice'
      });
    }

    invoice.status = 'cancelled';
    if (reason) {
      invoice.notes = (invoice.notes ? invoice.notes + '\n' : '') + `Cancelled: ${reason}`;
    }
    invoice.updatedBy = req.userId;

    await invoice.save();

    const cancelledInvoice = await Invoice.findById(invoice._id)
      .populate('client', 'code name');

    res.json({
      success: true,
      message: 'Invoice cancelled successfully',
      data: { invoice: cancelledInvoice }
    });
  } catch (error) {
    console.error('CancelInvoice error:', error);
    res.status(500).json({
      success: false,
      message: 'Error cancelling invoice',
      error: error.message
    });
  }
};

/**
 * Obtener facturas por cliente
 * GET /api/invoices/by-client/:clientId
 */
const getInvoicesByClient = async (req, res) => {
  try {
    const client = await Client.findById(req.params.clientId);
    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Client not found'
      });
    }

    const invoices = await Invoice.find({
      client: req.params.clientId
    })
      .populate('items.article', 'code name')
      .populate('createdBy', 'name email')
      .sort({ invoiceDate: -1 })
      .limit(50);

    const summary = {
      total: invoices.length,
      totalAmount: invoices.reduce((sum, inv) => sum + inv.totalAmount, 0),
      pending: invoices.filter(inv => inv.status === 'pending').length,
      overdue: invoices.filter(inv => inv.status === 'overdue').length,
      paid: invoices.filter(inv => inv.status === 'paid').length,
      cancelled: invoices.filter(inv => inv.status === 'cancelled').length,
      pendingAmount: invoices
        .filter(inv => ['pending', 'overdue'].includes(inv.status))
        .reduce((sum, inv) => sum + inv.totalAmount, 0),
      paidAmount: invoices
        .filter(inv => inv.status === 'paid')
        .reduce((sum, inv) => sum + inv.totalAmount, 0)
    };

    res.json({
      success: true,
      data: {
        client: {
          _id: client._id,
          code: client.code,
          name: client.name
        },
        invoices,
        summary
      }
    });
  } catch (error) {
    console.error('GetInvoicesByClient error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching invoices by client',
      error: error.message
    });
  }
};

/**
 * Obtener facturas vencidas
 * GET /api/invoices/overdue
 */
const getOverdueInvoices = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const overdueInvoices = await Invoice.find({
      dueDate: { $lt: today },
      status: { $in: ['pending', 'overdue'] }
    })
      .populate('client', 'code name')
      .populate('items.article', 'code name')
      .sort({ dueDate: 1 });

    // Actualizar estado a overdue
    for (const invoice of overdueInvoices) {
      if (invoice.status === 'pending') {
        invoice.status = 'overdue';
        await invoice.save();
      }
    }

    const summary = {
      count: overdueInvoices.length,
      totalAmount: overdueInvoices.reduce((sum, inv) => sum + inv.totalAmount, 0)
    };

    res.json({
      success: true,
      data: {
        invoices: overdueInvoices,
        summary
      }
    });
  } catch (error) {
    console.error('GetOverdueInvoices error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching overdue invoices',
      error: error.message
    });
  }
};

/**
 * Obtener resumen de facturas
 * GET /api/invoices/summary
 */
const getInvoicesSummary = async (req, res) => {
  try {
    const { dateFrom, dateTo } = req.query;

    const query = {};
    if (dateFrom || dateTo) {
      query.invoiceDate = {};
      if (dateFrom) query.invoiceDate.$gte = new Date(dateFrom);
      if (dateTo) query.invoiceDate.$lte = new Date(dateTo);
    }

    const invoices = await Invoice.find(query);

    const summary = {
      total: invoices.length,
      totalAmount: invoices.reduce((sum, inv) => sum + inv.totalAmount, 0),
      byStatus: {
        pending: {
          count: invoices.filter(inv => inv.status === 'pending').length,
          amount: invoices
            .filter(inv => inv.status === 'pending')
            .reduce((sum, inv) => sum + inv.totalAmount, 0)
        },
        overdue: {
          count: invoices.filter(inv => inv.status === 'overdue').length,
          amount: invoices
            .filter(inv => inv.status === 'overdue')
            .reduce((sum, inv) => sum + inv.totalAmount, 0)
        },
        paid: {
          count: invoices.filter(inv => inv.status === 'paid').length,
          amount: invoices
            .filter(inv => inv.status === 'paid')
            .reduce((sum, inv) => sum + inv.totalAmount, 0)
        },
        cancelled: {
          count: invoices.filter(inv => inv.status === 'cancelled').length,
          amount: invoices
            .filter(inv => inv.status === 'cancelled')
            .reduce((sum, inv) => sum + inv.totalAmount, 0)
        }
      },
      totalTax: invoices.reduce((sum, inv) => sum + (inv.totalTax || 0), 0),
      totalDiscount: invoices.reduce((sum, inv) => sum + (inv.totalDiscount || 0), 0)
    };

    res.json({
      success: true,
      data: { summary }
    });
  } catch (error) {
    console.error('GetInvoicesSummary error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching invoices summary',
      error: error.message
    });
  }
};

module.exports = {
  getInvoices,
  getInvoiceById,
  createInvoice,
  updateInvoice,
  payInvoice,
  cancelInvoice,
  getInvoicesByClient,
  getOverdueInvoices,
  getInvoicesSummary,
  invoiceValidation
};
