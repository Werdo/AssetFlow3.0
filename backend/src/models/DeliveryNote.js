const mongoose = require('mongoose');

/**
 * Esquema de Albarán de Entrega
 * Documento de entrega/recepción de mercancías
 */
const deliveryNoteSchema = new mongoose.Schema({
  // Numeración
  number: {
    type: String,
    required: [true, 'Delivery note number is required'],
    unique: true,
    trim: true,
    uppercase: true,
    index: true
  },
  series: {
    type: String,
    default: 'ALB',
    trim: true,
    uppercase: true
  },

  // Tipo de albarán
  type: {
    type: String,
    enum: ['inbound', 'outbound', 'transfer', 'return'],
    required: true,
    index: true
  },

  // Fechas
  date: {
    type: Date,
    required: true,
    default: Date.now,
    index: true
  },
  deliveryDate: Date,
  expirationDate: Date,

  // Cliente
  client: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Client',
    index: true
  },

  // Almacenes
  sourceWarehouse: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Warehouse',
    index: true
  },
  destinationWarehouse: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Warehouse',
    required: true,
    index: true
  },

  // Líneas del albarán
  lines: [{
    article: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Article',
      required: true
    },
    lot: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lot'
    },
    description: String,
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
      min: 0,
      default: 0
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
    total: Number,
    location: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Location'
    },
    notes: String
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
  taxAmount: {
    type: Number,
    default: 0
  },
  total: {
    type: Number,
    default: 0
  },

  // Estado
  status: {
    type: String,
    enum: ['draft', 'pending', 'in_progress', 'completed', 'cancelled'],
    default: 'draft',
    index: true
  },

  // Procesamiento
  processedDate: Date,
  processedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },

  // Relación con factura
  invoice: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Invoice'
  },
  isInvoiced: {
    type: Boolean,
    default: false,
    index: true
  },

  // Transporte
  carrier: String,
  trackingNumber: String,
  shippingCost: {
    type: Number,
    default: 0
  },

  // Dirección de entrega
  shippingAddress: {
    street: String,
    number: String,
    city: String,
    state: String,
    postalCode: String,
    country: { type: String, default: 'España' }
  },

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
deliveryNoteSchema.index({ number: 1 }, { unique: true });
deliveryNoteSchema.index({ type: 1, status: 1 });
deliveryNoteSchema.index({ client: 1, date: -1 });
deliveryNoteSchema.index({ destinationWarehouse: 1, date: -1 });
deliveryNoteSchema.index({ date: -1 });

// Métodos para calcular totales
deliveryNoteSchema.methods.calculateTotals = function() {
  this.subtotal = 0;
  this.discountAmount = 0;
  this.taxAmount = 0;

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
  });

  this.total = this.subtotal - this.discountAmount + this.taxAmount;
};

// Método para procesar albarán
deliveryNoteSchema.methods.process = async function(userId) {
  if (this.status !== 'pending') {
    throw new Error('Only pending delivery notes can be processed');
  }

  const Stock = mongoose.model('Stock');

  for (const line of this.lines) {
    if (this.type === 'outbound') {
      // Reducir stock
      const stock = await Stock.findOne({
        article: line.article,
        warehouse: this.sourceWarehouse
      });

      if (stock) {
        await stock.removeStock(line.quantity, userId);
      }
    } else if (this.type === 'inbound') {
      // Aumentar stock
      let stock = await Stock.findOne({
        article: line.article,
        warehouse: this.destinationWarehouse,
        location: line.location
      });

      if (!stock) {
        stock = new Stock({
          article: line.article,
          warehouse: this.destinationWarehouse,
          location: line.location,
          quantity: 0,
          createdBy: userId
        });
      }

      await stock.addStock(line.quantity, line.unitPrice, userId);
    }
  }

  this.status = 'completed';
  this.processedDate = new Date();
  this.processedBy = userId;
  this.updatedBy = userId;

  return this.save();
};

// Pre-save hook
deliveryNoteSchema.pre('save', function(next) {
  this.calculateTotals();
  next();
});

const DeliveryNote = mongoose.model('DeliveryNote', deliveryNoteSchema);

module.exports = DeliveryNote;
