const mongoose = require('mongoose');

/**
 * Esquema de Ubicación
 * Representa ubicaciones específicas dentro de un almacén
 */
const locationSchema = new mongoose.Schema({
  // Identificación
  code: {
    type: String,
    required: [true, 'Location code is required'],
    trim: true,
    uppercase: true,
    index: true
  },
  name: {
    type: String,
    required: [true, 'Location name is required'],
    trim: true,
    index: true
  },
  description: {
    type: String,
    trim: true,
    default: ''
  },

  // Almacén al que pertenece
  warehouse: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Warehouse',
    required: [true, 'Warehouse is required'],
    index: true
  },

  // Jerarquía de ubicación (ej: Pasillo-Estantería-Nivel-Compartimento)
  aisle: {
    type: String,
    trim: true,
    default: '',
    index: true
  },
  rack: {
    type: String,
    trim: true,
    default: '',
    index: true
  },
  shelf: {
    type: String,
    trim: true,
    default: '',
    index: true
  },
  bin: {
    type: String,
    trim: true,
    default: '',
    index: true
  },

  // Tipo de ubicación
  type: {
    type: String,
    enum: ['storage', 'picking', 'receiving', 'shipping', 'return', 'quarantine', 'staging'],
    default: 'storage',
    index: true
  },

  // Zona (para agrupar ubicaciones)
  zone: {
    type: String,
    trim: true,
    default: '',
    index: true
  },

  // Características físicas
  capacity: {
    type: Number,
    min: 0,
    default: 0 // en unidades, kg, m³, etc.
  },
  maxWeight: {
    type: Number,
    min: 0,
    default: 0 // en kg
  },
  dimensions: {
    length: { type: Number, min: 0, default: 0 }, // en cm
    width: { type: Number, min: 0, default: 0 },
    height: { type: Number, min: 0, default: 0 }
  },

  // Control de temperatura (para almacenes especiales)
  requiresTemperatureControl: {
    type: Boolean,
    default: false
  },
  minTemperature: {
    type: Number,
    default: 0 // en °C
  },
  maxTemperature: {
    type: Number,
    default: 25 // en °C
  },

  // Prioridad de picking (1 = más alta)
  pickingPriority: {
    type: Number,
    min: 1,
    max: 10,
    default: 5,
    index: true
  },

  // Estado
  active: {
    type: Boolean,
    default: true,
    index: true
  },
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

  // Ocupación
  isEmpty: {
    type: Boolean,
    default: true,
    index: true
  },
  isFull: {
    type: Boolean,
    default: false,
    index: true
  },

  // Restricciones
  allowedArticles: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Article'
  }],
  allowedFamilies: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Family'
  }],
  restrictionMode: {
    type: String,
    enum: ['none', 'whitelist', 'blacklist'],
    default: 'none'
  },

  // Coordenadas dentro del almacén (opcional, para mapas visuales)
  coordinates: {
    x: { type: Number, default: 0 },
    y: { type: Number, default: 0 },
    z: { type: Number, default: 0 }
  },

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
  },

  // Última inspección
  lastInspectionDate: Date,
  lastInspectionBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Índices compuestos
locationSchema.index({ warehouse: 1, code: 1 }, { unique: true });
locationSchema.index({ warehouse: 1, active: 1 });
locationSchema.index({ warehouse: 1, type: 1, active: 1 });
locationSchema.index({ warehouse: 1, zone: 1, active: 1 });
locationSchema.index({ warehouse: 1, isEmpty: 1, active: 1 });
locationSchema.index({ warehouse: 1, aisle: 1, rack: 1, shelf: 1, bin: 1 });

// Virtual para el stock en esta ubicación
locationSchema.virtual('stock', {
  ref: 'Stock',
  localField: '_id',
  foreignField: 'location'
});

// Virtual para código completo de ubicación
locationSchema.virtual('fullCode').get(function() {
  const parts = [
    this.aisle && `P${this.aisle}`,
    this.rack && `E${this.rack}`,
    this.shelf && `N${this.shelf}`,
    this.bin && `C${this.bin}`
  ].filter(Boolean);

  return parts.join('-') || this.code;
});

// Virtual para volumen disponible
locationSchema.virtual('volume').get(function() {
  const { length, width, height } = this.dimensions;
  return (length * width * height) / 1000000; // convertir de cm³ a m³
});

// Método para verificar si puede almacenar un artículo
locationSchema.methods.canStore = function(article, quantity = 1) {
  // Verificar si está activa y no bloqueada
  if (!this.active || this.blocked) return false;

  // Verificar si está llena
  if (this.isFull) return false;

  // Verificar restricciones de artículos
  if (this.restrictionMode === 'whitelist') {
    if (this.allowedArticles.length > 0) {
      const articleId = article._id || article;
      if (!this.allowedArticles.some(id => id.equals(articleId))) {
        return false;
      }
    }
  }

  if (this.restrictionMode === 'blacklist') {
    if (this.allowedArticles.length > 0) {
      const articleId = article._id || article;
      if (this.allowedArticles.some(id => id.equals(articleId))) {
        return false;
      }
    }
  }

  // Verificar restricciones de familias
  if (this.allowedFamilies.length > 0 && article.family) {
    const familyId = article.family._id || article.family;
    if (!this.allowedFamilies.some(id => id.equals(familyId))) {
      return false;
    }
  }

  return true;
};

// Método para calcular ocupación actual
locationSchema.methods.getCurrentOccupancy = async function() {
  const Stock = mongoose.model('Stock');
  const stock = await Stock.find({ location: this._id, quantity: { $gt: 0 } });

  let totalQuantity = 0;
  stock.forEach(s => {
    totalQuantity += s.quantity;
  });

  if (this.capacity === 0) return 0;
  return (totalQuantity / this.capacity) * 100;
};

// Método para verificar disponibilidad
locationSchema.methods.getAvailableCapacity = async function() {
  const Stock = mongoose.model('Stock');
  const stock = await Stock.find({ location: this._id, quantity: { $gt: 0 } });

  let totalQuantity = 0;
  stock.forEach(s => {
    totalQuantity += s.quantity;
  });

  return Math.max(0, this.capacity - totalQuantity);
};

// Método estático para buscar ubicación vacía
locationSchema.statics.findEmptyLocation = async function(warehouseId, options = {}) {
  const query = {
    warehouse: warehouseId,
    active: true,
    blocked: false,
    isEmpty: true
  };

  if (options.type) query.type = options.type;
  if (options.zone) query.zone = options.zone;

  return this.findOne(query).sort({ pickingPriority: 1, code: 1 });
};

// Método estático para buscar mejor ubicación para artículo
locationSchema.statics.findBestLocation = async function(warehouseId, article, quantity = 1) {
  const locations = await this.find({
    warehouse: warehouseId,
    active: true,
    blocked: false,
    isFull: false
  }).sort({ pickingPriority: 1, code: 1 });

  for (const location of locations) {
    if (await location.canStore(article, quantity)) {
      const available = await location.getAvailableCapacity();
      if (available >= quantity) {
        return location;
      }
    }
  }

  return null;
};

// Pre-save hook para actualizar estado de ocupación
locationSchema.pre('save', async function(next) {
  // Actualizar estado isEmpty/isFull basado en stock
  if (this.isModified('capacity')) {
    const occupancy = await this.getCurrentOccupancy();
    this.isEmpty = occupancy === 0;
    this.isFull = occupancy >= 100;
  }

  next();
});

const Location = mongoose.model('Location', locationSchema);

module.exports = Location;
