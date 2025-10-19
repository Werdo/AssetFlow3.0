const mongoose = require('mongoose');

/**
 * Esquema de Factura
 * Gestión de facturas de venta
 */
const invoiceSchema = new mongoose.Schema({
  // Numeración
  number: {
    type: String,
    required: [true, 'Invoice number is required'],
    unique: true,
    trim: true,
    uppercase: true,
    index: true
  },
  series: {
    type: String,
    default: 'FAC',
    trim: true,
    uppercase: true
  },

  // Tipo de factura
  type: {
    type: String,
    enum: ['sale', 'service', 'rectification', 'simplified'],
    default: 'sale',
    index: true
  },

  // Cliente
  client: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Client',
    required: [true, 'Client is required'],
    index: true
  },

  // Fechas
  date: {
    type: Date,
    required: true,
    default: Date.now,
    index: true
  },
  dueDate: {
    type: Date,
    required: true,
    index: true
  },
  paymentDate: Date,

  // Líneas de factura
  lines: [{
    article: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Article'
    },
    deliveryNote: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DeliveryNote'
    },
    description: {
      type: String,
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 0
    },
    unit: {
      type: String,
      default: 'unit'
    },
    unitPrice: {
      type: Number,
      required: true,
      min: 0
    },
    discount: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    tax: {
      type: Number,
      min: 0,
      default: 21
    },
    subtotal: Number,
    total: Number
  }],

  // Totales
  subtotal: {
    type: Number,
    default: 0
  },
  discountAmount: {
    type: Number,
    default: 0
  },
  taxableBase: {
    type: Number,
    default: 0
  },
  taxAmount: {
    type: Number,
    default: 0
  },
  total: {
    type: Number,
    default: 0
  },

  // Impuestos desglosados
  taxes: [{
    rate: Number,
    base: Number,
    amount: Number
  }],

  // Estado
  status: {
    type: String,
    enum: ['draft', 'issued', 'sent', 'paid', 'overdue', 'cancelled'],
    default: 'draft',
    index: true
  },

  // Pagos
  payments: [{
    date: { type: Date, default: Date.now },
    amount: { type: Number, required: true },
    method: {
      type: String,
      enum: ['cash', 'card', 'transfer', 'check', 'other'],
      default: 'transfer'
    },
    reference: String,
    notes: String,
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],

  paidAmount: {
    type: Number,
    default: 0
  },
  pendingAmount: {
    type: Number,
    default: 0
  },

  // Condiciones de pago
  paymentTerms: {
    type: String,
    enum: ['immediate', '15_days', '30_days', '60_days', '90_days'],
    default: '30_days'
  },

  // Relaciones
  deliveryNotes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'DeliveryNote'
  }],

  // Observaciones
  notes: {
    type: String,
    trim: true,
    default: ''
  },
  internalNotes: {
    type: String,
    trim: true,
    default: ''
  },

  // Auditoría
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Índices
invoiceSchema.index({ number: 1 }, { unique: true });
invoiceSchema.index({ client: 1, date: -1 });
invoiceSchema.index({ status: 1, dueDate: 1 });
invoiceSchema.index({ date: -1 });

// Virtual para indicar si está vencida
invoiceSchema.virtual('isOverdue').get(function() {
  return this.status === 'issued' &&
         this.dueDate < new Date() &&
         this.pendingAmount > 0;
});

// Método para calcular totales
invoiceSchema.methods.calculateTotals = function() {
  this.subtotal = 0;
  this.discountAmount = 0;
  this.taxAmount = 0;
  const taxBreakdown = {};

  this.lines.forEach(line => {
    const lineSubtotal = line.quantity * line.unitPrice;
    const lineDiscount = lineSubtotal * (line.discount / 100);
    const lineBase = lineSubtotal - lineDiscount;
    const lineTax = lineBase * (line.tax / 100);

    line.subtotal = lineSubtotal;
    line.total = lineBase + lineTax;

    this.subtotal += lineSubtotal;
    this.discountAmount += lineDiscount;
    this.taxAmount += lineTax;

    // Agrupar impuestos por tasa
    if (!taxBreakdown[line.tax]) {
      taxBreakdown[line.tax] = { base: 0, amount: 0 };
    }
    taxBreakdown[line.tax].base += lineBase;
    taxBreakdown[line.tax].amount += lineTax;
  });

  this.taxableBase = this.subtotal - this.discountAmount;
  this.total = this.taxableBase + this.taxAmount;

  // Actualizar desglose de impuestos
  this.taxes = Object.keys(taxBreakdown).map(rate => ({
    rate: parseFloat(rate),
    base: taxBreakdown[rate].base,
    amount: taxBreakdown[rate].amount
  }));

  // Actualizar pendiente
  this.pendingAmount = this.total - this.paidAmount;
};

// Método para registrar pago
invoiceSchema.methods.addPayment = async function(amount, method, reference, userId, notes = '') {
  if (amount <= 0) {
    throw new Error('Payment amount must be greater than 0');
  }

  if (amount > this.pendingAmount) {
    throw new Error('Payment amount exceeds pending amount');
  }

  this.payments.push({
    date: new Date(),
    amount,
    method,
    reference,
    notes,
    createdBy: userId
  });

  this.paidAmount += amount;
  this.pendingAmount = this.total - this.paidAmount;

  if (this.pendingAmount <= 0) {
    this.status = 'paid';
    this.paymentDate = new Date();
  }

  this.updatedBy = userId;

  return this.save();
};

// Método para cancelar factura
invoiceSchema.methods.cancel = async function(userId) {
  if (this.status === 'paid') {
    throw new Error('Cannot cancel paid invoice');
  }

  this.status = 'cancelled';
  this.updatedBy = userId;

  return this.save();
};

// Pre-save hook
invoiceSchema.pre('save', function(next) {
  this.calculateTotals();

  // Verificar si está vencida
  if (this.status === 'issued' && this.dueDate < new Date() && this.pendingAmount > 0) {
    this.status = 'overdue';
  }

  next();
});

const Invoice = mongoose.model('Invoice', invoiceSchema);

module.exports = Invoice;
