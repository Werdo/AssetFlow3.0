const mongoose = require('mongoose');

/**
 * Esquema de Stock/Inventario
 * Representa el inventario de artículos en almacenes y ubicaciones
 */
const stockSchema = new mongoose.Schema({
  // Artículo
  article: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Article',
    required: [true, 'Article is required'],
    index: true
  },

  // Almacén
  warehouse: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Warehouse',
    required: [true, 'Warehouse is required'],
    index: true
  },

  // Ubicación específica dentro del almacén
  location: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Location',
    index: true
  },

  // Lote (para artículos que requieren control de lotes)
  lot: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lot',
    index: true
  },

  // Cantidad
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    default: 0,
    index: true
  },

  // Cantidad reservada (pedidos pendientes de envío)
  reservedQuantity: {
    type: Number,
    default: 0,
    min: 0
  },

  // Cantidad disponible (calculada: quantity - reservedQuantity)
  // Se implementa como virtual

  // Unidad de medida
  unit: {
    type: String,
    enum: ['unit', 'kg', 'g', 'l', 'ml', 'm', 'cm', 'box', 'pallet'],
    default: 'unit'
  },

  // Costo promedio ponderado
  averageCost: {
    type: Number,
    min: 0,
    default: 0
  },

  // Valor total del stock (quantity * averageCost)
  totalValue: {
    type: Number,
    min: 0,
    default: 0
  },

  // Estado del stock
  status: {
    type: String,
    enum: ['available', 'reserved', 'blocked', 'damaged', 'expired', 'in_transit'],
    default: 'available',
    index: true
  },

  // Fechas
  lastMovementDate: {
    type: Date,
    default: Date.now,
    index: true
  },
  lastCountDate: {
    type: Date,
    index: true
  },

  // Información de calidad
  condition: {
    type: String,
    enum: ['new', 'good', 'fair', 'poor', 'damaged'],
    default: 'new'
  },

  // Temperatura (para artículos sensibles)
  currentTemperature: {
    type: Number
  },
  temperatureHistory: [{
    temperature: Number,
    recordedAt: { type: Date, default: Date.now }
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
  },
  lastCountBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Índices compuestos para búsquedas eficientes
stockSchema.index({ article: 1, warehouse: 1, location: 1 }, { unique: true, sparse: true });
stockSchema.index({ article: 1, warehouse: 1 });
stockSchema.index({ warehouse: 1, status: 1 });
stockSchema.index({ article: 1, status: 1 });
stockSchema.index({ lot: 1 }, { sparse: true });
stockSchema.index({ quantity: 1 });
stockSchema.index({ lastMovementDate: -1 });

// Virtual para cantidad disponible
stockSchema.virtual('availableQuantity').get(function() {
  return Math.max(0, this.quantity - this.reservedQuantity);
});

// Virtual para indicar si está bajo stock mínimo
stockSchema.virtual('isLowStock').get(function() {
  // Este virtual requiere population del article
  if (this.article && this.article.minimumStock) {
    return this.quantity <= this.article.minimumStock;
  }
  return false;
});

// Virtual para días desde último movimiento
stockSchema.virtual('daysSinceLastMovement').get(function() {
  if (!this.lastMovementDate) return 0;
  const now = new Date();
  const diffTime = Math.abs(now - this.lastMovementDate);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Método para reservar cantidad
stockSchema.methods.reserve = async function(quantity) {
  if (this.availableQuantity < quantity) {
    throw new Error('Insufficient available quantity');
  }

  this.reservedQuantity += quantity;
  return this.save();
};

// Método para liberar reserva
stockSchema.methods.unreserve = async function(quantity) {
  this.reservedQuantity = Math.max(0, this.reservedQuantity - quantity);
  return this.save();
};

// Método para añadir stock
stockSchema.methods.addStock = async function(quantity, cost = null, userId = null) {
  const oldQuantity = this.quantity;
  const oldTotalValue = this.totalValue;

  this.quantity += quantity;

  // Actualizar costo promedio ponderado si se proporciona costo
  if (cost !== null && cost > 0) {
    const newTotalValue = oldTotalValue + (quantity * cost);
    this.averageCost = newTotalValue / this.quantity;
    this.totalValue = newTotalValue;
  } else {
    this.totalValue = this.quantity * this.averageCost;
  }

  this.lastMovementDate = new Date();
  if (userId) this.updatedBy = userId;

  return this.save();
};

// Método para restar stock
stockSchema.methods.removeStock = async function(quantity, userId = null) {
  if (this.quantity < quantity) {
    throw new Error('Insufficient stock quantity');
  }

  this.quantity -= quantity;
  this.totalValue = this.quantity * this.averageCost;
  this.lastMovementDate = new Date();
  if (userId) this.updatedBy = userId;

  return this.save();
};

// Método para ajustar inventario (conteo físico)
stockSchema.methods.adjustStock = async function(newQuantity, userId = null) {
  const difference = newQuantity - this.quantity;
  this.quantity = newQuantity;
  this.totalValue = this.quantity * this.averageCost;
  this.lastCountDate = new Date();
  this.lastMovementDate = new Date();
  if (userId) {
    this.lastCountBy = userId;
    this.updatedBy = userId;
  }

  return this.save();
};

// Método para transferir stock a otra ubicación
stockSchema.methods.transferTo = async function(targetWarehouse, targetLocation = null, quantity = null) {
  const transferQuantity = quantity || this.quantity;

  if (this.quantity < transferQuantity) {
    throw new Error('Insufficient stock for transfer');
  }

  // Buscar o crear stock en destino
  let targetStock = await mongoose.model('Stock').findOne({
    article: this.article,
    warehouse: targetWarehouse,
    location: targetLocation
  });

  if (!targetStock) {
    targetStock = new (mongoose.model('Stock'))({
      article: this.article,
      warehouse: targetWarehouse,
      location: targetLocation,
      quantity: 0,
      unit: this.unit,
      averageCost: this.averageCost,
      totalValue: 0,
      createdBy: this.updatedBy
    });
  }

  // Actualizar cantidades
  await this.removeStock(transferQuantity, this.updatedBy);
  await targetStock.addStock(transferQuantity, this.averageCost, this.updatedBy);

  return { source: this, target: targetStock };
};

// Método estático para obtener stock total de un artículo
stockSchema.statics.getTotalStock = async function(articleId, warehouseId = null) {
  const query = { article: articleId, status: 'available' };
  if (warehouseId) query.warehouse = warehouseId;

  const result = await this.aggregate([
    { $match: query },
    {
      $group: {
        _id: null,
        totalQuantity: { $sum: '$quantity' },
        totalReserved: { $sum: '$reservedQuantity' },
        totalValue: { $sum: '$totalValue' }
      }
    }
  ]);

  if (result.length === 0) {
    return { totalQuantity: 0, totalReserved: 0, availableQuantity: 0, totalValue: 0 };
  }

  return {
    totalQuantity: result[0].totalQuantity,
    totalReserved: result[0].totalReserved,
    availableQuantity: result[0].totalQuantity - result[0].totalReserved,
    totalValue: result[0].totalValue
  };
};

// Método estático para obtener artículos con bajo stock
stockSchema.statics.getLowStockArticles = async function(warehouseId = null) {
  const pipeline = [
    {
      $lookup: {
        from: 'articles',
        localField: 'article',
        foreignField: '_id',
        as: 'articleData'
      }
    },
    { $unwind: '$articleData' },
    {
      $group: {
        _id: '$article',
        totalQuantity: { $sum: '$quantity' },
        minimumStock: { $first: '$articleData.minimumStock' },
        reorderPoint: { $first: '$articleData.reorderPoint' },
        articleData: { $first: '$articleData' }
      }
    },
    {
      $match: {
        $expr: { $lte: ['$totalQuantity', '$minimumStock'] }
      }
    },
    { $sort: { totalQuantity: 1 } }
  ];

  if (warehouseId) {
    pipeline.unshift({ $match: { warehouse: warehouseId } });
  }

  return this.aggregate(pipeline);
};

// Método estático para valoración de inventario
stockSchema.statics.getInventoryValue = async function(warehouseId = null) {
  const query = { status: 'available' };
  if (warehouseId) query.warehouse = warehouseId;

  const result = await this.aggregate([
    { $match: query },
    {
      $group: {
        _id: '$warehouse',
        totalValue: { $sum: '$totalValue' },
        totalItems: { $sum: 1 },
        totalQuantity: { $sum: '$quantity' }
      }
    }
  ]);

  return result;
};

// Pre-save hook para validaciones y cálculos
stockSchema.pre('save', function(next) {
  // Calcular valor total
  this.totalValue = this.quantity * this.averageCost;

  // Validar que la cantidad reservada no supere la cantidad total
  if (this.reservedQuantity > this.quantity) {
    this.reservedQuantity = this.quantity;
  }

  // Si la cantidad es 0, marcar como no disponible
  if (this.quantity <= 0) {
    this.status = 'available'; // Mantener disponible para futuras entradas
  }

  next();
});

const Stock = mongoose.model('Stock', stockSchema);

module.exports = Stock;
