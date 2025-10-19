const mongoose = require('mongoose');

/**
 * Esquema de Lote
 * Control de lotes y números de serie para trazabilidad
 */
const lotSchema = new mongoose.Schema({
  // Identificación del lote
  lotNumber: {
    type: String,
    required: [true, 'Lot number is required'],
    trim: true,
    uppercase: true,
    index: true
  },

  // Artículo al que pertenece
  article: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Article',
    required: [true, 'Article is required'],
    index: true
  },

  // Tipo de lote
  type: {
    type: String,
    enum: ['batch', 'serial_number'],
    default: 'batch',
    index: true
  },

  // Fechas de control
  manufacturingDate: {
    type: Date,
    index: true
  },
  expirationDate: {
    type: Date,
    index: true
  },
  receivedDate: {
    type: Date,
    default: Date.now,
    index: true
  },

  // Proveedor
  supplier: {
    type: String,
    trim: true,
    default: ''
  },
  supplierLotNumber: {
    type: String,
    trim: true,
    default: ''
  },

  // Cantidad inicial y actual
  initialQuantity: {
    type: Number,
    required: [true, 'Initial quantity is required'],
    min: 0,
    default: 0
  },
  currentQuantity: {
    type: Number,
    min: 0,
    default: 0
  },

  // Unidad de medida
  unit: {
    type: String,
    enum: ['unit', 'kg', 'g', 'l', 'ml', 'm', 'cm', 'box', 'pallet'],
    default: 'unit'
  },

  // Estado del lote
  status: {
    type: String,
    enum: ['active', 'expired', 'recalled', 'quarantine', 'depleted', 'blocked'],
    default: 'active',
    index: true
  },

  // Control de calidad
  qualityCheck: {
    passed: { type: Boolean, default: true },
    checkedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    checkedDate: Date,
    notes: String
  },

  // Certificaciones y documentos
  certificates: [{
    name: String,
    number: String,
    url: String,
    issuedDate: Date,
    expirationDate: Date
  }],

  // Trazabilidad
  origin: {
    country: { type: String, default: '' },
    facility: { type: String, default: '' },
    batch: { type: String, default: '' }
  },

  // Almacén y ubicación principal
  warehouse: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Warehouse',
    index: true
  },
  location: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Location',
    index: true
  },

  // Alertas
  daysToExpiration: {
    type: Number,
    index: true
  },
  isExpiringSoon: {
    type: Boolean,
    default: false,
    index: true
  },
  isExpired: {
    type: Boolean,
    default: false,
    index: true
  },

  // Bloqueo
  blocked: {
    type: Boolean,
    default: false,
    index: true
  },
  blockReason: {
    type: String,
    trim: true,
    default: ''
  },
  blockedDate: Date,
  blockedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },

  // Historial de movimientos
  movements: [{
    type: { type: String, enum: ['in', 'out', 'adjustment', 'transfer'] },
    quantity: Number,
    date: { type: Date, default: Date.now },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reference: String,
    notes: String
  }],

  // Notas
  notes: {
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

// Índices compuestos
lotSchema.index({ article: 1, lotNumber: 1 }, { unique: true });
lotSchema.index({ article: 1, status: 1 });
lotSchema.index({ expirationDate: 1, status: 1 });
lotSchema.index({ warehouse: 1, status: 1 });
lotSchema.index({ isExpired: 1, status: 1 });
lotSchema.index({ isExpiringSoon: 1, status: 1 });

// Virtual para indicar si está disponible
lotSchema.virtual('isAvailable').get(function() {
  return this.status === 'active' &&
         !this.blocked &&
         !this.isExpired &&
         this.currentQuantity > 0;
});

// Virtual para porcentaje de uso
lotSchema.virtual('usagePercentage').get(function() {
  if (this.initialQuantity === 0) return 0;
  return ((this.initialQuantity - this.currentQuantity) / this.initialQuantity) * 100;
});

// Método para calcular días hasta expiración
lotSchema.methods.calculateDaysToExpiration = function() {
  if (!this.expirationDate) return null;

  const now = new Date();
  const diffTime = this.expirationDate - now;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return diffDays;
};

// Método para verificar si está cerca de expirar
lotSchema.methods.checkExpiration = function(warningDays = 30) {
  const days = this.calculateDaysToExpiration();

  if (days === null) return false;

  this.daysToExpiration = days;

  if (days < 0) {
    this.isExpired = true;
    this.isExpiringSoon = false;
    if (this.status === 'active') {
      this.status = 'expired';
    }
  } else if (days <= warningDays) {
    this.isExpiringSoon = true;
    this.isExpired = false;
  } else {
    this.isExpiringSoon = false;
    this.isExpired = false;
  }

  return this.isExpired || this.isExpiringSoon;
};

// Método para añadir cantidad
lotSchema.methods.addQuantity = async function(quantity, userId = null) {
  this.currentQuantity += quantity;

  this.movements.push({
    type: 'in',
    quantity: quantity,
    date: new Date(),
    user: userId,
    notes: 'Stock addition'
  });

  if (userId) this.updatedBy = userId;

  return this.save();
};

// Método para restar cantidad
lotSchema.methods.removeQuantity = async function(quantity, userId = null, reference = '') {
  if (this.currentQuantity < quantity) {
    throw new Error('Insufficient quantity in lot');
  }

  this.currentQuantity -= quantity;

  this.movements.push({
    type: 'out',
    quantity: quantity,
    date: new Date(),
    user: userId,
    reference: reference,
    notes: 'Stock removal'
  });

  if (this.currentQuantity === 0) {
    this.status = 'depleted';
  }

  if (userId) this.updatedBy = userId;

  return this.save();
};

// Método para ajustar cantidad
lotSchema.methods.adjustQuantity = async function(newQuantity, userId = null, reason = '') {
  const difference = newQuantity - this.currentQuantity;

  this.currentQuantity = newQuantity;

  this.movements.push({
    type: 'adjustment',
    quantity: difference,
    date: new Date(),
    user: userId,
    notes: reason || 'Inventory adjustment'
  });

  if (userId) this.updatedBy = userId;

  return this.save();
};

// Método para bloquear lote
lotSchema.methods.block = async function(reason, userId = null) {
  this.blocked = true;
  this.blockReason = reason;
  this.blockedDate = new Date();
  if (userId) this.blockedBy = userId;

  return this.save();
};

// Método para desbloquear lote
lotSchema.methods.unblock = async function() {
  this.blocked = false;
  this.blockReason = '';
  this.blockedDate = null;
  this.blockedBy = null;

  return this.save();
};

// Método estático para obtener lotes próximos a vencer
lotSchema.statics.getExpiringSoon = async function(days = 30, articleId = null) {
  const query = {
    status: 'active',
    expirationDate: { $exists: true },
    isExpired: false
  };

  if (articleId) query.article = articleId;

  const lots = await this.find(query)
    .populate('article', 'code name')
    .populate('warehouse', 'code name')
    .sort({ expirationDate: 1 });

  return lots.filter(lot => {
    const daysToExp = lot.calculateDaysToExpiration();
    return daysToExp !== null && daysToExp >= 0 && daysToExp <= days;
  });
};

// Método estático para obtener lotes vencidos
lotSchema.statics.getExpired = async function(articleId = null) {
  const query = {
    status: { $in: ['active', 'expired'] },
    expirationDate: { $lt: new Date() }
  };

  if (articleId) query.article = articleId;

  return this.find(query)
    .populate('article', 'code name')
    .populate('warehouse', 'code name')
    .sort({ expirationDate: 1 });
};

// Método estático para obtener lote más antiguo disponible (FIFO)
lotSchema.statics.getOldestAvailable = async function(articleId, warehouseId = null) {
  const query = {
    article: articleId,
    status: 'active',
    blocked: false,
    currentQuantity: { $gt: 0 }
  };

  if (warehouseId) query.warehouse = warehouseId;

  return this.findOne(query)
    .sort({ receivedDate: 1, manufacturingDate: 1 });
};

// Método estático para obtener lote que expire primero (FEFO)
lotSchema.statics.getClosestToExpire = async function(articleId, warehouseId = null) {
  const query = {
    article: articleId,
    status: 'active',
    blocked: false,
    currentQuantity: { $gt: 0 },
    expirationDate: { $exists: true, $gte: new Date() }
  };

  if (warehouseId) query.warehouse = warehouseId;

  return this.findOne(query)
    .sort({ expirationDate: 1 });
};

// Pre-save hook para calcular estados
lotSchema.pre('save', function(next) {
  // Verificar expiración
  this.checkExpiration();

  // Si la cantidad es 0, marcar como agotado
  if (this.currentQuantity === 0 && this.status === 'active') {
    this.status = 'depleted';
  }

  next();
});

const Lot = mongoose.model('Lot', lotSchema);

module.exports = Lot;
