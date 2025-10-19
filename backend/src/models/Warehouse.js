const mongoose = require('mongoose');

/**
 * Esquema de Almacén
 * Representa almacenes/oficinas postales físicas
 */
const warehouseSchema = new mongoose.Schema({
  // Identificación
  code: {
    type: String,
    required: [true, 'Warehouse code is required'],
    unique: true,
    trim: true,
    uppercase: true,
    index: true
  },
  name: {
    type: String,
    required: [true, 'Warehouse name is required'],
    trim: true,
    index: true
  },
  description: {
    type: String,
    trim: true,
    default: ''
  },

  // Tipo de almacén
  type: {
    type: String,
    enum: ['main', 'branch', 'warehouse', 'transit', 'external'],
    default: 'branch',
    index: true
  },

  // Dirección
  address: {
    street: { type: String, trim: true, default: '' },
    number: { type: String, trim: true, default: '' },
    floor: { type: String, trim: true, default: '' },
    city: { type: String, trim: true, default: '', index: true },
    state: { type: String, trim: true, default: '' },
    postalCode: { type: String, trim: true, default: '', index: true },
    country: { type: String, trim: true, default: 'España' },
    latitude: Number,
    longitude: Number
  },

  // Contacto
  phone: {
    type: String,
    trim: true,
    default: ''
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email']
  },
  manager: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    index: true
  },

  // Características físicas
  area: {
    type: Number,
    min: 0,
    default: 0 // en m²
  },
  capacity: {
    type: Number,
    min: 0,
    default: 0 // en m³ o unidades
  },
  zones: {
    type: Number,
    min: 0,
    default: 0 // número de zonas
  },

  // Horarios
  schedule: {
    monday: {
      open: { type: String, default: '09:00' },
      close: { type: String, default: '18:00' },
      isClosed: { type: Boolean, default: false }
    },
    tuesday: {
      open: { type: String, default: '09:00' },
      close: { type: String, default: '18:00' },
      isClosed: { type: Boolean, default: false }
    },
    wednesday: {
      open: { type: String, default: '09:00' },
      close: { type: String, default: '18:00' },
      isClosed: { type: Boolean, default: false }
    },
    thursday: {
      open: { type: String, default: '09:00' },
      close: { type: String, default: '18:00' },
      isClosed: { type: Boolean, default: false }
    },
    friday: {
      open: { type: String, default: '09:00' },
      close: { type: String, default: '18:00' },
      isClosed: { type: Boolean, default: false }
    },
    saturday: {
      open: { type: String, default: '09:00' },
      close: { type: String, default: '14:00' },
      isClosed: { type: Boolean, default: false }
    },
    sunday: {
      open: { type: String, default: '09:00' },
      close: { type: String, default: '14:00' },
      isClosed: { type: Boolean, default: true }
    }
  },

  // Configuración
  allowsNegativeStock: {
    type: Boolean,
    default: false
  },
  requiresLocationControl: {
    type: Boolean,
    default: true
  },
  autoGenerateLocations: {
    type: Boolean,
    default: false
  },

  // Estado
  active: {
    type: Boolean,
    default: true,
    index: true
  },
  isDefault: {
    type: Boolean,
    default: false,
    index: true
  },

  // Costos operativos
  monthlyCost: {
    type: Number,
    min: 0,
    default: 0
  },
  costPerM2: {
    type: Number,
    min: 0,
    default: 0
  },

  // Imágenes
  images: [{
    url: String,
    alt: String,
    isPrimary: { type: Boolean, default: false }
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
warehouseSchema.index({ code: 1, active: 1 });
warehouseSchema.index({ name: 1, active: 1 });
warehouseSchema.index({ type: 1, active: 1 });
warehouseSchema.index({ 'address.city': 1, active: 1 });

// Virtual para ubicaciones de este almacén
warehouseSchema.virtual('locations', {
  ref: 'Location',
  localField: '_id',
  foreignField: 'warehouse'
});

// Virtual para stock de este almacén
warehouseSchema.virtual('stock', {
  ref: 'Stock',
  localField: '_id',
  foreignField: 'warehouse'
});

// Virtual para dirección completa
warehouseSchema.virtual('fullAddress').get(function() {
  const addr = this.address;
  const parts = [
    addr.street,
    addr.number,
    addr.floor && `Piso ${addr.floor}`,
    addr.postalCode,
    addr.city,
    addr.state,
    addr.country
  ].filter(Boolean);

  return parts.join(', ');
});

// Método para verificar si está abierto en un día/hora específicos
warehouseSchema.methods.isOpen = function(dayOfWeek, time) {
  const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const dayName = days[dayOfWeek];
  const daySchedule = this.schedule[dayName];

  if (daySchedule.isClosed) return false;

  // Comparar tiempo (formato HH:mm)
  if (time >= daySchedule.open && time <= daySchedule.close) {
    return true;
  }

  return false;
};

// Método para verificar si está abierto ahora
warehouseSchema.methods.isCurrentlyOpen = function() {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  return this.isOpen(dayOfWeek, time);
};

// Método para obtener número de ubicaciones
warehouseSchema.methods.getLocationCount = async function() {
  return mongoose.model('Location').countDocuments({ warehouse: this._id });
};

// Método para obtener ocupación (requiere calcular desde Stock)
warehouseSchema.methods.getOccupancy = async function() {
  const Stock = mongoose.model('Stock');
  const totalStock = await Stock.aggregate([
    { $match: { warehouse: this._id } },
    { $group: { _id: null, total: { $sum: '$quantity' } } }
  ]);

  if (!totalStock.length || this.capacity === 0) return 0;
  return (totalStock[0].total / this.capacity) * 100;
};

// Pre-save hook para validaciones
warehouseSchema.pre('save', async function(next) {
  // Solo un almacén puede ser el predeterminado
  if (this.isDefault) {
    await mongoose.model('Warehouse').updateMany(
      { _id: { $ne: this._id }, isDefault: true },
      { $set: { isDefault: false } }
    );
  }

  // Asegurar que al menos hay un almacén predeterminado
  if (!this.isDefault) {
    const defaultCount = await mongoose.model('Warehouse').countDocuments({
      _id: { $ne: this._id },
      isDefault: true
    });

    if (defaultCount === 0) {
      this.isDefault = true;
    }
  }

  next();
});

// Método estático para obtener almacén predeterminado
warehouseSchema.statics.getDefault = async function() {
  return this.findOne({ isDefault: true, active: true });
};

// Método estático para obtener almacenes por tipo
warehouseSchema.statics.getByType = async function(type) {
  return this.find({ type, active: true }).sort({ name: 1 });
};

const Warehouse = mongoose.model('Warehouse', warehouseSchema);

module.exports = Warehouse;
