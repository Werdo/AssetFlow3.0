const mongoose = require('mongoose');

/**
 * Esquema de Depósito
 * Gestión de depósitos de clientes en almacenes postales
 */
const depositSchema = new mongoose.Schema({
  // Numeración
  number: {
    type: String,
    required: [true, 'Deposit number is required'],
    unique: true,
    trim: true,
    uppercase: true,
    index: true
  },
  series: {
    type: String,
    default: 'DEP',
    trim: true,
    uppercase: true
  },

  // Cliente
  client: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Client',
    required: [true, 'Client is required'],
    index: true
  },

  // Almacén
  warehouse: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Warehouse',
    required: [true, 'Warehouse is required'],
    index: true
  },

  // Fechas
  depositDate: {
    type: Date,
    required: true,
    default: Date.now,
    index: true
  },
  startDate: {
    type: Date,
    required: true,
    default: Date.now
  },
  endDate: Date,
  withdrawalDate: Date,

  // Líneas del depósito
  items: [{
    article: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Article',
      required: true
    },
    description: String,
    quantity: {
      type: Number,
      required: true,
      min: 0
    },
    withdrawnQuantity: {
      type: Number,
      default: 0,
      min: 0
    },
    unit: {
      type: String,
      default: 'unit'
    },
    location: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Location'
    },
    lot: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lot'
    },
    estimatedValue: {
      type: Number,
      default: 0
    },
    condition: {
      type: String,
      enum: ['new', 'good', 'fair', 'poor'],
      default: 'good'
    },
    notes: String
  }],

  // Estado
  status: {
    type: String,
    enum: ['active', 'partial', 'withdrawn', 'expired', 'cancelled'],
    default: 'active',
    index: true
  },

  // Condiciones
  storageFee: {
    type: Number,
    default: 0
  },
  feeFrequency: {
    type: String,
    enum: ['daily', 'weekly', 'monthly', 'none'],
    default: 'none'
  },
  insuranceValue: {
    type: Number,
    default: 0
  },
  requiresSignature: {
    type: Boolean,
    default: true
  },

  // Retiro
  authorizedPersons: [{
    name: String,
    idNumber: String,
    phone: String,
    relationship: String
  }],

  // Facturación
  invoice: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Invoice'
  },
  isInvoiced: {
    type: Boolean,
    default: false
  },
  totalFees: {
    type: Number,
    default: 0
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
  },
  withdrawnBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Índices
depositSchema.index({ number: 1 }, { unique: true });
depositSchema.index({ client: 1, status: 1 });
depositSchema.index({ warehouse: 1, status: 1 });
depositSchema.index({ depositDate: -1 });
depositSchema.index({ endDate: 1, status: 1 });

// Virtual para cantidad restante
depositSchema.virtual('remainingItems').get(function() {
  return this.items.reduce((total, item) => {
    return total + (item.quantity - item.withdrawnQuantity);
  }, 0);
});

// Virtual para días de almacenamiento
depositSchema.virtual('storageDays').get(function() {
  const endDate = this.withdrawalDate || new Date();
  const diffTime = Math.abs(endDate - this.startDate);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Método para calcular tarifas
depositSchema.methods.calculateFees = function() {
  if (this.feeFrequency === 'none' || this.storageFee === 0) {
    this.totalFees = 0;
    return 0;
  }

  const days = this.storageDays;
  let periods = 0;

  switch (this.feeFrequency) {
    case 'daily':
      periods = days;
      break;
    case 'weekly':
      periods = Math.ceil(days / 7);
      break;
    case 'monthly':
      periods = Math.ceil(days / 30);
      break;
  }

  this.totalFees = periods * this.storageFee;
  return this.totalFees;
};

// Método para retirar items
depositSchema.methods.withdrawItems = async function(itemId, quantity, userId) {
  const item = this.items.id(itemId);

  if (!item) {
    throw new Error('Item not found in deposit');
  }

  const available = item.quantity - item.withdrawnQuantity;

  if (quantity > available) {
    throw new Error('Insufficient quantity available');
  }

  item.withdrawnQuantity += quantity;

  // Actualizar estado del depósito
  const allWithdrawn = this.items.every(i => i.quantity === i.withdrawnQuantity);
  const someWithdrawn = this.items.some(i => i.withdrawnQuantity > 0);

  if (allWithdrawn) {
    this.status = 'withdrawn';
    this.withdrawalDate = new Date();
    this.withdrawnBy = userId;
  } else if (someWithdrawn) {
    this.status = 'partial';
  }

  this.updatedBy = userId;
  return this.save();
};

// Pre-save hook
depositSchema.pre('save', function(next) {
  // Calcular tarifas
  this.calculateFees();

  // Verificar expiración
  if (this.endDate && new Date() > this.endDate && this.status === 'active') {
    this.status = 'expired';
  }

  next();
});

const Deposit = mongoose.model('Deposit', depositSchema);

module.exports = Deposit;
