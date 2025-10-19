const mongoose = require('mongoose');

/**
 * Esquema de Cliente
 * Representa clientes/destinatarios de las oficinas postales
 */
const clientSchema = new mongoose.Schema({
  // Identificación
  code: {
    type: String,
    required: [true, 'Client code is required'],
    unique: true,
    trim: true,
    uppercase: true,
    index: true
  },

  // Tipo de cliente
  type: {
    type: String,
    enum: ['individual', 'company', 'government', 'ngo'],
    default: 'individual',
    required: true,
    index: true
  },

  // Datos personales (para individual)
  firstName: {
    type: String,
    trim: true,
    default: ''
  },
  lastName: {
    type: String,
    trim: true,
    default: ''
  },

  // Datos empresa (para company)
  companyName: {
    type: String,
    trim: true,
    default: '',
    index: true
  },
  taxId: {
    type: String,
    trim: true,
    default: '',
    index: true
  },
  vatNumber: {
    type: String,
    trim: true,
    default: ''
  },

  // Contacto
  email: {
    type: String,
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    index: true
  },
  phone: {
    type: String,
    trim: true,
    default: ''
  },
  mobile: {
    type: String,
    trim: true,
    default: ''
  },
  fax: {
    type: String,
    trim: true,
    default: ''
  },
  website: {
    type: String,
    trim: true,
    default: ''
  },

  // Dirección principal
  address: {
    street: { type: String, trim: true, default: '' },
    number: { type: String, trim: true, default: '' },
    floor: { type: String, trim: true, default: '' },
    apartment: { type: String, trim: true, default: '' },
    city: { type: String, trim: true, default: '', index: true },
    state: { type: String, trim: true, default: '' },
    postalCode: { type: String, trim: true, default: '', index: true },
    country: { type: String, trim: true, default: 'España' },
    latitude: Number,
    longitude: Number
  },

  // Dirección de envío alternativa
  shippingAddress: {
    street: { type: String, trim: true, default: '' },
    number: { type: String, trim: true, default: '' },
    floor: { type: String, trim: true, default: '' },
    apartment: { type: String, trim: true, default: '' },
    city: { type: String, trim: true, default: '' },
    state: { type: String, trim: true, default: '' },
    postalCode: { type: String, trim: true, default: '' },
    country: { type: String, trim: true, default: 'España' },
    latitude: Number,
    longitude: Number
  },

  // Dirección de facturación
  billingAddress: {
    street: { type: String, trim: true, default: '' },
    number: { type: String, trim: true, default: '' },
    floor: { type: String, trim: true, default: '' },
    apartment: { type: String, trim: true, default: '' },
    city: { type: String, trim: true, default: '' },
    state: { type: String, trim: true, default: '' },
    postalCode: { type: String, trim: true, default: '' },
    country: { type: String, trim: true, default: 'España' }
  },

  // Personas de contacto
  contacts: [{
    name: { type: String, trim: true },
    position: { type: String, trim: true },
    email: { type: String, trim: true },
    phone: { type: String, trim: true },
    mobile: { type: String, trim: true },
    isPrimary: { type: Boolean, default: false }
  }],

  // Información comercial
  creditLimit: {
    type: Number,
    min: 0,
    default: 0
  },
  currentBalance: {
    type: Number,
    default: 0
  },
  paymentTerms: {
    type: String,
    enum: ['immediate', '15_days', '30_days', '60_days', '90_days', 'custom'],
    default: 'immediate'
  },
  paymentTermsDays: {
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

  // Clasificación
  category: {
    type: String,
    enum: ['A', 'B', 'C', 'D'],
    default: 'C'
  },
  tags: [String],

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

  // Preferencias
  preferredLanguage: {
    type: String,
    enum: ['es', 'en', 'fr', 'de'],
    default: 'es'
  },
  receiveNewsletter: {
    type: Boolean,
    default: false
  },

  // Documentos
  documents: [{
    name: String,
    url: String,
    type: String,
    uploadDate: { type: Date, default: Date.now }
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

  // Fechas importantes
  firstPurchaseDate: Date,
  lastPurchaseDate: Date
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Índices compuestos
clientSchema.index({ code: 1, active: 1 });
clientSchema.index({ type: 1, active: 1 });
clientSchema.index({ companyName: 1, active: 1 });
clientSchema.index({ email: 1, active: 1 });
clientSchema.index({ 'address.postalCode': 1 });
clientSchema.index({ category: 1, active: 1 });

// Virtual para nombre completo
clientSchema.virtual('fullName').get(function() {
  if (this.type === 'company' || this.type === 'government' || this.type === 'ngo') {
    return this.companyName;
  }
  return `${this.firstName} ${this.lastName}`.trim() || 'Sin nombre';
});

// Virtual para dirección completa
clientSchema.virtual('fullAddress').get(function() {
  const addr = this.address;
  const parts = [
    addr.street,
    addr.number,
    addr.floor && `Piso ${addr.floor}`,
    addr.apartment && `Apto ${addr.apartment}`,
    addr.postalCode,
    addr.city,
    addr.state,
    addr.country
  ].filter(Boolean);

  return parts.join(', ');
});

// Virtual para facturas del cliente
clientSchema.virtual('invoices', {
  ref: 'Invoice',
  localField: '_id',
  foreignField: 'client'
});

// Virtual para albaranes del cliente
clientSchema.virtual('deliveryNotes', {
  ref: 'DeliveryNote',
  localField: '_id',
  foreignField: 'client'
});

// Virtual para depósitos del cliente
clientSchema.virtual('deposits', {
  ref: 'Deposit',
  localField: '_id',
  foreignField: 'client'
});

// Método para verificar crédito disponible
clientSchema.methods.getAvailableCredit = function() {
  return Math.max(0, this.creditLimit - this.currentBalance);
};

// Método para verificar si puede comprar
clientSchema.methods.canPurchase = function(amount) {
  if (this.blocked) return false;
  if (!this.active) return false;
  if (this.creditLimit === 0) return true; // Sin límite de crédito
  return (this.currentBalance + amount) <= this.creditLimit;
};

// Método para actualizar balance
clientSchema.methods.updateBalance = async function(amount) {
  this.currentBalance += amount;
  return this.save();
};

// Método para obtener contacto principal
clientSchema.methods.getPrimaryContact = function() {
  return this.contacts.find(c => c.isPrimary) || this.contacts[0] || null;
};

// Pre-save hook para validaciones
clientSchema.pre('save', function(next) {
  // Validar que solo un contacto sea primario
  const primaryContacts = this.contacts.filter(c => c.isPrimary);
  if (primaryContacts.length > 1) {
    // Dejar solo el primero como primario
    this.contacts.forEach((contact, index) => {
      contact.isPrimary = index === 0;
    });
  }

  // Si es empresa, asegurar que tiene nombre de empresa
  if ((this.type === 'company' || this.type === 'government' || this.type === 'ngo') && !this.companyName) {
    return next(new Error('Company name is required for company/government/ngo clients'));
  }

  // Si es individual, asegurar que tiene nombre o apellido
  if (this.type === 'individual' && !this.firstName && !this.lastName) {
    return next(new Error('First name or last name is required for individual clients'));
  }

  next();
});

const Client = mongoose.model('Client', clientSchema);

module.exports = Client;
