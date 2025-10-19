const express = require('express');
const router = express.Router();

const {
  getDeliveryNotes,
  getDeliveryNoteById,
  createDeliveryNote,
  updateDeliveryNote,
  approveDeliveryNote,
  processDeliveryNote,
  cancelDeliveryNote,
  getDeliveryNotesByClient,
  deliveryNoteValidation
} = require('../controllers/deliveryNoteController');

const { authenticate, authorize } = require('../middleware/auth');

/**
 * @route   GET /api/delivery-notes/by-client/:clientId
 * @desc    Obtener albaranes por cliente
 * @access  Private
 */
router.get('/by-client/:clientId', authenticate, getDeliveryNotesByClient);

/**
 * @route   POST /api/delivery-notes/:id/approve
 * @desc    Aprobar albarán
 * @access  Private (Manager/Admin)
 */
router.post('/:id/approve', authenticate, authorize('admin', 'manager'), approveDeliveryNote);

/**
 * @route   POST /api/delivery-notes/:id/process
 * @desc    Procesar albarán (actualizar stock)
 * @access  Private (Manager/Admin)
 */
router.post('/:id/process', authenticate, authorize('admin', 'manager'), processDeliveryNote);

/**
 * @route   POST /api/delivery-notes/:id/cancel
 * @desc    Cancelar albarán
 * @access  Private (Manager/Admin)
 */
router.post('/:id/cancel', authenticate, authorize('admin', 'manager'), cancelDeliveryNote);

/**
 * @route   GET /api/delivery-notes
 * @desc    Obtener todos los albaranes (con filtros y paginación)
 * @access  Private
 */
router.get('/', authenticate, getDeliveryNotes);

/**
 * @route   GET /api/delivery-notes/:id
 * @desc    Obtener albarán por ID
 * @access  Private
 */
router.get('/:id', authenticate, getDeliveryNoteById);

/**
 * @route   POST /api/delivery-notes
 * @desc    Crear nuevo albarán
 * @access  Private (Manager/Admin)
 */
router.post('/', authenticate, authorize('admin', 'manager'), deliveryNoteValidation, createDeliveryNote);

/**
 * @route   PUT /api/delivery-notes/:id
 * @desc    Actualizar albarán
 * @access  Private (Manager/Admin)
 */
router.put('/:id', authenticate, authorize('admin', 'manager'), deliveryNoteValidation, updateDeliveryNote);

module.exports = router;
