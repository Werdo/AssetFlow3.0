const { DeliveryNote, Client, Warehouse, Article, Stock } = require('../models');
const { body, validationResult } = require('express-validator');

/**
 * Validaciones para crear/actualizar albaranes
 */
const deliveryNoteValidation = [
  body('deliveryNoteNumber').trim().notEmpty().withMessage('Delivery note number is required'),
  body('client').isMongoId().withMessage('Valid client ID is required'),
  body('warehouse').isMongoId().withMessage('Valid warehouse ID is required'),
  body('type').isIn(['inbound', 'outbound']).withMessage('Type must be inbound or outbound'),
  body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
  body('items.*.article').isMongoId().withMessage('Valid article ID is required for each item'),
  body('items.*.quantity').isFloat({ min: 0.01 }).withMessage('Quantity must be > 0 for each item')
];

/**
 * Obtener todos los albaranes
 * GET /api/delivery-notes
 */
const getDeliveryNotes = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      search = '',
      client = '',
      warehouse = '',
      type = '',
      status = '',
      dateFrom = '',
      dateTo = '',
      sortBy = 'deliveryDate',
      sortOrder = 'desc'
    } = req.query;

    // Construir query
    const query = {};

    if (search) {
      query.$or = [
        { deliveryNoteNumber: { $regex: search, $options: 'i' } },
        { referenceNumber: { $regex: search, $options: 'i' } }
      ];
    }

    if (client) query.client = client;
    if (warehouse) query.warehouse = warehouse;
    if (type) query.type = type;
    if (status) query.status = status;

    // Filtro de fechas
    if (dateFrom || dateTo) {
      query.deliveryDate = {};
      if (dateFrom) query.deliveryDate.$gte = new Date(dateFrom);
      if (dateTo) query.deliveryDate.$lte = new Date(dateTo);
    }

    // Paginación
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

    const [deliveryNotes, total] = await Promise.all([
      DeliveryNote.find(query)
        .populate('client', 'code name')
        .populate('warehouse', 'code name')
        .populate('items.article', 'code name')
        .populate('createdBy', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit)),
      DeliveryNote.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: {
        deliveryNotes,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    console.error('GetDeliveryNotes error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching delivery notes',
      error: error.message
    });
  }
};

/**
 * Obtener albarán por ID
 * GET /api/delivery-notes/:id
 */
const getDeliveryNoteById = async (req, res) => {
  try {
    const deliveryNote = await DeliveryNote.findById(req.params.id)
      .populate('client')
      .populate('warehouse')
      .populate('items.article')
      .populate('createdBy', 'name email')
      .populate('approvedBy', 'name email')
      .populate('updatedBy', 'name email');

    if (!deliveryNote) {
      return res.status(404).json({
        success: false,
        message: 'Delivery note not found'
      });
    }

    res.json({
      success: true,
      data: { deliveryNote }
    });
  } catch (error) {
    console.error('GetDeliveryNoteById error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching delivery note',
      error: error.message
    });
  }
};

/**
 * Crear nuevo albarán
 * POST /api/delivery-notes
 */
const createDeliveryNote = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    // Verificar si el número de albarán ya existe
    const existingDeliveryNote = await DeliveryNote.findOne({
      deliveryNoteNumber: req.body.deliveryNoteNumber
    });
    if (existingDeliveryNote) {
      return res.status(400).json({
        success: false,
        message: 'Delivery note number already exists'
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

    // Verificar que el almacén existe
    const warehouse = await Warehouse.findById(req.body.warehouse);
    if (!warehouse) {
      return res.status(404).json({
        success: false,
        message: 'Warehouse not found'
      });
    }

    // Verificar que todos los artículos existen
    for (const item of req.body.items) {
      const article = await Article.findById(item.article);
      if (!article) {
        return res.status(404).json({
          success: false,
          message: `Article ${item.article} not found`
        });
      }
    }

    const deliveryNote = new DeliveryNote({
      ...req.body,
      createdBy: req.userId
    });

    await deliveryNote.save();

    const populatedDeliveryNote = await DeliveryNote.findById(deliveryNote._id)
      .populate('client', 'code name')
      .populate('warehouse', 'code name')
      .populate('items.article', 'code name')
      .populate('createdBy', 'name email');

    res.status(201).json({
      success: true,
      message: 'Delivery note created successfully',
      data: { deliveryNote: populatedDeliveryNote }
    });
  } catch (error) {
    console.error('CreateDeliveryNote error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating delivery note',
      error: error.message
    });
  }
};

/**
 * Actualizar albarán
 * PUT /api/delivery-notes/:id
 */
const updateDeliveryNote = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const deliveryNote = await DeliveryNote.findById(req.params.id);
    if (!deliveryNote) {
      return res.status(404).json({
        success: false,
        message: 'Delivery note not found'
      });
    }

    // No permitir editar albaranes procesados o cancelados
    if (['processed', 'cancelled'].includes(deliveryNote.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot update delivery note with status: ${deliveryNote.status}`
      });
    }

    // Verificar número de albarán único si se está cambiando
    if (req.body.deliveryNoteNumber && req.body.deliveryNoteNumber !== deliveryNote.deliveryNoteNumber) {
      const existingDeliveryNote = await DeliveryNote.findOne({
        deliveryNoteNumber: req.body.deliveryNoteNumber
      });
      if (existingDeliveryNote) {
        return res.status(400).json({
          success: false,
          message: 'Delivery note number already exists'
        });
      }
    }

    // Actualizar campos
    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined && key !== 'createdBy' && key !== 'status') {
        deliveryNote[key] = req.body[key];
      }
    });

    deliveryNote.updatedBy = req.userId;
    await deliveryNote.save();

    const updatedDeliveryNote = await DeliveryNote.findById(deliveryNote._id)
      .populate('client', 'code name')
      .populate('warehouse', 'code name')
      .populate('items.article', 'code name')
      .populate('updatedBy', 'name email');

    res.json({
      success: true,
      message: 'Delivery note updated successfully',
      data: { deliveryNote: updatedDeliveryNote }
    });
  } catch (error) {
    console.error('UpdateDeliveryNote error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating delivery note',
      error: error.message
    });
  }
};

/**
 * Aprobar albarán
 * POST /api/delivery-notes/:id/approve
 */
const approveDeliveryNote = async (req, res) => {
  try {
    const deliveryNote = await DeliveryNote.findById(req.params.id);
    if (!deliveryNote) {
      return res.status(404).json({
        success: false,
        message: 'Delivery note not found'
      });
    }

    if (deliveryNote.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Only pending delivery notes can be approved'
      });
    }

    deliveryNote.status = 'approved';
    deliveryNote.approvedBy = req.userId;
    deliveryNote.approvalDate = new Date();
    deliveryNote.updatedBy = req.userId;

    await deliveryNote.save();

    const updatedDeliveryNote = await DeliveryNote.findById(deliveryNote._id)
      .populate('client', 'code name')
      .populate('warehouse', 'code name')
      .populate('approvedBy', 'name email');

    res.json({
      success: true,
      message: 'Delivery note approved successfully',
      data: { deliveryNote: updatedDeliveryNote }
    });
  } catch (error) {
    console.error('ApproveDeliveryNote error:', error);
    res.status(500).json({
      success: false,
      message: 'Error approving delivery note',
      error: error.message
    });
  }
};

/**
 * Procesar albarán (actualizar stock)
 * POST /api/delivery-notes/:id/process
 */
const processDeliveryNote = async (req, res) => {
  try {
    const deliveryNote = await DeliveryNote.findById(req.params.id)
      .populate('items.article');

    if (!deliveryNote) {
      return res.status(404).json({
        success: false,
        message: 'Delivery note not found'
      });
    }

    if (deliveryNote.status !== 'approved') {
      return res.status(400).json({
        success: false,
        message: 'Only approved delivery notes can be processed'
      });
    }

    // Procesar cada item del albarán
    for (const item of deliveryNote.items) {
      // Buscar o crear registro de stock
      let stock = await Stock.findOne({
        article: item.article._id,
        warehouse: deliveryNote.warehouse,
        location: null
      });

      const quantityChange = deliveryNote.type === 'inbound' ? item.quantity : -item.quantity;

      if (stock) {
        // Verificar stock suficiente para salidas
        if (deliveryNote.type === 'outbound' && stock.quantity < item.quantity) {
          return res.status(400).json({
            success: false,
            message: `Insufficient stock for article: ${item.article.name}`
          });
        }

        stock.quantity += quantityChange;
        stock.lastMovementDate = new Date();
        stock.updatedBy = req.userId;

        // Registrar movimiento
        stock.movements.push({
          type: deliveryNote.type === 'inbound' ? 'delivery_in' : 'delivery_out',
          quantity: item.quantity,
          reason: 'delivery_note',
          notes: `Delivery Note: ${deliveryNote.deliveryNoteNumber}`,
          performedBy: req.userId,
          date: new Date()
        });

        await stock.save();
      } else {
        // Crear nuevo registro de stock (solo para entradas)
        if (deliveryNote.type === 'outbound') {
          return res.status(400).json({
            success: false,
            message: `No stock found for article: ${item.article.name}`
          });
        }

        stock = new Stock({
          article: item.article._id,
          warehouse: deliveryNote.warehouse,
          quantity: item.quantity,
          lastMovementDate: new Date(),
          movements: [{
            type: 'delivery_in',
            quantity: item.quantity,
            reason: 'delivery_note',
            notes: `Delivery Note: ${deliveryNote.deliveryNoteNumber}`,
            performedBy: req.userId,
            date: new Date()
          }],
          createdBy: req.userId
        });

        await stock.save();
      }
    }

    // Actualizar estado del albarán
    deliveryNote.status = 'processed';
    deliveryNote.processedDate = new Date();
    deliveryNote.updatedBy = req.userId;
    await deliveryNote.save();

    const processedDeliveryNote = await DeliveryNote.findById(deliveryNote._id)
      .populate('client', 'code name')
      .populate('warehouse', 'code name')
      .populate('items.article', 'code name');

    res.json({
      success: true,
      message: 'Delivery note processed successfully and stock updated',
      data: { deliveryNote: processedDeliveryNote }
    });
  } catch (error) {
    console.error('ProcessDeliveryNote error:', error);
    res.status(500).json({
      success: false,
      message: 'Error processing delivery note',
      error: error.message
    });
  }
};

/**
 * Cancelar albarán
 * POST /api/delivery-notes/:id/cancel
 */
const cancelDeliveryNote = async (req, res) => {
  try {
    const { reason } = req.body;

    const deliveryNote = await DeliveryNote.findById(req.params.id);
    if (!deliveryNote) {
      return res.status(404).json({
        success: false,
        message: 'Delivery note not found'
      });
    }

    if (deliveryNote.status === 'processed') {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel processed delivery notes'
      });
    }

    deliveryNote.status = 'cancelled';
    if (reason) {
      deliveryNote.notes = (deliveryNote.notes ? deliveryNote.notes + '\n' : '') + `Cancelled: ${reason}`;
    }
    deliveryNote.updatedBy = req.userId;

    await deliveryNote.save();

    const cancelledDeliveryNote = await DeliveryNote.findById(deliveryNote._id)
      .populate('client', 'code name')
      .populate('warehouse', 'code name');

    res.json({
      success: true,
      message: 'Delivery note cancelled successfully',
      data: { deliveryNote: cancelledDeliveryNote }
    });
  } catch (error) {
    console.error('CancelDeliveryNote error:', error);
    res.status(500).json({
      success: false,
      message: 'Error cancelling delivery note',
      error: error.message
    });
  }
};

/**
 * Obtener albaranes por cliente
 * GET /api/delivery-notes/by-client/:clientId
 */
const getDeliveryNotesByClient = async (req, res) => {
  try {
    const client = await Client.findById(req.params.clientId);
    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Client not found'
      });
    }

    const deliveryNotes = await DeliveryNote.find({
      client: req.params.clientId
    })
      .populate('warehouse', 'code name')
      .populate('items.article', 'code name')
      .sort({ deliveryDate: -1 })
      .limit(50);

    const summary = {
      total: deliveryNotes.length,
      pending: deliveryNotes.filter(dn => dn.status === 'pending').length,
      approved: deliveryNotes.filter(dn => dn.status === 'approved').length,
      processed: deliveryNotes.filter(dn => dn.status === 'processed').length,
      cancelled: deliveryNotes.filter(dn => dn.status === 'cancelled').length
    };

    res.json({
      success: true,
      data: {
        client: {
          _id: client._id,
          code: client.code,
          name: client.name
        },
        deliveryNotes,
        summary
      }
    });
  } catch (error) {
    console.error('GetDeliveryNotesByClient error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching delivery notes by client',
      error: error.message
    });
  }
};

module.exports = {
  getDeliveryNotes,
  getDeliveryNoteById,
  createDeliveryNote,
  updateDeliveryNote,
  approveDeliveryNote,
  processDeliveryNote,
  cancelDeliveryNote,
  getDeliveryNotesByClient,
  deliveryNoteValidation
};
