const express = require('express');
const router = express.Router();

const {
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
} = require('../controllers/invoiceController');

const { authenticate, authorize } = require('../middleware/auth');

/**
 * @route   GET /api/invoices/summary
 * @desc    Obtener resumen de facturas
 * @access  Private (Manager/Admin)
 */
router.get('/summary', authenticate, authorize('admin', 'manager'), getInvoicesSummary);

/**
 * @route   GET /api/invoices/overdue
 * @desc    Obtener facturas vencidas
 * @access  Private (Manager/Admin)
 */
router.get('/overdue', authenticate, authorize('admin', 'manager'), getOverdueInvoices);

/**
 * @route   GET /api/invoices/by-client/:clientId
 * @desc    Obtener facturas por cliente
 * @access  Private
 */
router.get('/by-client/:clientId', authenticate, getInvoicesByClient);

/**
 * @route   POST /api/invoices/:id/pay
 * @desc    Marcar factura como pagada
 * @access  Private (Manager/Admin)
 */
router.post('/:id/pay', authenticate, authorize('admin', 'manager'), payInvoice);

/**
 * @route   POST /api/invoices/:id/cancel
 * @desc    Cancelar factura
 * @access  Private (Manager/Admin)
 */
router.post('/:id/cancel', authenticate, authorize('admin', 'manager'), cancelInvoice);

/**
 * @route   GET /api/invoices
 * @desc    Obtener todas las facturas (con filtros y paginación)
 * @access  Private
 */
router.get('/', authenticate, getInvoices);

/**
 * @route   GET /api/invoices/:id
 * @desc    Obtener factura por ID
 * @access  Private
 */
router.get('/:id', authenticate, getInvoiceById);

/**
 * @route   POST /api/invoices
 * @desc    Crear nueva factura
 * @access  Private (Manager/Admin)
 */
router.post('/', authenticate, authorize('admin', 'manager'), invoiceValidation, createInvoice);

/**
 * @route   PUT /api/invoices/:id
 * @desc    Actualizar factura
 * @access  Private (Manager/Admin)
 */
router.put('/:id', authenticate, authorize('admin', 'manager'), invoiceValidation, updateInvoice);

module.exports = router;
