const mongoose = require('mongoose');

/**
 * Esquema de Artículo
 * Representa un artículo/producto en el sistema de gestión de activos
 */
const articleSchema = new mongoose.Schema({
  // Información básica
  code: {
    type: String,
    required: [true, 'Article code is required'],
    unique: true,
    trim: true,
    uppercase: true,
    index: true
  },
  name: {
    type: String,
    required: [true, 'Article name is required'],
    trim: true,
    index: true
  },
  description: {
    type: String,
    trim: true,
    default: ''
  },

  // Clasificación
  family: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Family',
    required: [true, 'Family is required'],
    index: true
  },

  // Características físicas
  weight: {
    type: Number,
    min: [0, 'Weight cannot be negative'],
    default: 0
  },
  volume: {
    type: Number,
    min: [0, 'Volume cannot be negative'],
    default: 0
  },
  dimensions: {
    length: { type: Number, min: 0, default: 0 },
    width: { type: Number, min: 0, default: 0 },
    height: { type: Number, min: 0, default: 0 }
  },

  // Información comercial
  barcode: {
    type: String,
    trim: true,
    default: '',
    index: true
  },
  sku: {
    type: String,
    trim: true,
    default: '',
    index: true
  },
  manufacturer: {
    type: String,
    trim: true,
    default: ''
  },
  brand: {
    type: String,
    trim: true,
    default: ''
  },

  // Precios
  costPrice: {
    type: Number,
    min: [0, 'Cost price cannot be negative'],
    default: 0
  },
  salePrice: {
    type: Number,
    min: [0, 'Sale price cannot be negative'],
    default: 0
  },
  currency: {
    type: String,
    default: 'EUR',
    enum: ['EUR', 'USD', 'GBP']
  },

  // Control de inventario
  minimumStock: {
    type: Number,
    min: [0, 'Minimum stock cannot be negative'],
    default: 0
  },
  maximumStock: {
    type: Number,
    min: [0, 'Maximum stock cannot be negative'],
    default: 0
  },
  reorderPoint: {
    type: Number,
    min: [0, 'Reorder point cannot be negative'],
    default: 0
  },

  // Unidades de medida
  unit: {
    type: String,
    enum: ['unit', 'kg', 'g', 'l', 'ml', 'm', 'cm', 'box', 'pallet'],
    default: 'unit'
  },

  // Control de lotes y series
  requiresLot: {
    type: Boolean,
    default: false
  },
  requiresSerialNumber: {
    type: Boolean,
    default: false
  },

  // Estado
  active: {
    type: Boolean,
    default: true,
    index: true
  },
  discontinued: {
    type: Boolean,
    default: false
  },

  // Imágenes y archivos
  images: [{
    url: String,
    alt: String,
    isPrimary: { type: Boolean, default: false }
  }],
  documents: [{
    name: String,
    url: String,
    type: String
  }],

  // Notas y observaciones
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

// Índices compuestos para búsquedas eficientes
articleSchema.index({ code: 1, active: 1 });
articleSchema.index({ name: 1, active: 1 });
articleSchema.index({ family: 1, active: 1 });
articleSchema.index({ barcode: 1 }, { sparse: true });
articleSchema.index({ sku: 1 }, { sparse: true });

// Virtual para margen de beneficio
articleSchema.virtual('profitMargin').get(function() {
  if (this.costPrice === 0) return 0;
  return ((this.salePrice - this.costPrice) / this.costPrice) * 100;
});

// Virtual para stock actual (se calculará desde Stock model)
articleSchema.virtual('currentStock', {
  ref: 'Stock',
  localField: '_id',
  foreignField: 'article',
  justOne: false
});

// Método para verificar si necesita reposición
articleSchema.methods.needsReorder = function(currentStock) {
  return currentStock <= this.reorderPoint;
};

// Método para verificar si está bajo stock mínimo
articleSchema.methods.isBelowMinimum = function(currentStock) {
  return currentStock < this.minimumStock;
};

// Método para obtener datos públicos
articleSchema.methods.toPublic = function() {
  const article = this.toObject();
  return article;
};

// Pre-save hook para validaciones adicionales
articleSchema.pre('save', function(next) {
  // Asegurar que el stock máximo sea mayor que el mínimo
  if (this.maximumStock > 0 && this.minimumStock > this.maximumStock) {
    next(new Error('Minimum stock cannot be greater than maximum stock'));
  }

  // Asegurar que el punto de reorden esté entre min y max
  if (this.reorderPoint < this.minimumStock) {
    this.reorderPoint = this.minimumStock;
  }

  next();
});

const Article = mongoose.model('Article', articleSchema);

module.exports = Article;
