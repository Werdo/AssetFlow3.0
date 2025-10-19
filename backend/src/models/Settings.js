const mongoose = require('mongoose');

/**
 * Esquema de Configuración del Sistema
 * Configuraciones globales de AssetFlow
 */
const settingsSchema = new mongoose.Schema({
  // Identificador único (solo debe haber un documento de settings)
  key: {
    type: String,
    required: true,
    unique: true,
    default: 'assetflow_settings'
  },

  // Información de la empresa
  company: {
    name: { type: String, default: '' },
    legalName: { type: String, default: '' },
    taxId: { type: String, default: '' },
    address: {
      street: { type: String, default: '' },
      city: { type: String, default: '' },
      state: { type: String, default: '' },
      postalCode: { type: String, default: '' },
      country: { type: String, default: 'España' }
    },
    phone: { type: String, default: '' },
    email: { type: String, default: '' },
    website: { type: String, default: '' },
    logo: { type: String, default: '' }
  },

  // Configuración de numeración
  numbering: {
    invoices: {
      series: { type: String, default: 'FAC' },
      nextNumber: { type: Number, default: 1 },
      prefix: { type: String, default: '' },
      suffix: { type: String, default: '' },
      length: { type: Number, default: 6 }
    },
    deliveryNotes: {
      series: { type: String, default: 'ALB' },
      nextNumber: { type: Number, default: 1 },
      prefix: { type: String, default: '' },
      suffix: { type: String, default: '' },
      length: { type: Number, default: 6 }
    },
    deposits: {
      series: { type: String, default: 'DEP' },
      nextNumber: { type: Number, default: 1 },
      prefix: { type: String, default: '' },
      suffix: { type: String, default: '' },
      length: { type: Number, default: 6 }
    }
  },

  // Configuración de impuestos
  taxes: {
    defaultTaxRate: { type: Number, default: 21 },
    taxRates: [{
      name: String,
      rate: Number,
      default: Boolean
    }]
  },

  // Configuración de inventario
  inventory: {
    allowNegativeStock: { type: Boolean, default: false },
    defaultWarehouse: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse' },
    lowStockWarningDays: { type: Number, default: 30 },
    expirationWarningDays: { type: Number, default: 30 },
    costingMethod: {
      type: String,
      enum: ['FIFO', 'LIFO', 'WAC'],  // WAC = Weighted Average Cost
      default: 'WAC'
    },
    requireLotTracking: { type: Boolean, default: false }
  },

  // Configuración de pagos
  payments: {
    defaultPaymentTerms: {
      type: String,
      enum: ['immediate', '15_days', '30_days', '60_days', '90_days'],
      default: '30_days'
    },
    enablePaymentReminders: { type: Boolean, default: true },
    reminderDaysBefore: { type: Number, default: 3 },
    overdueReminderDays: { type: Number, default: 7 }
  },

  // Configuración de notificaciones
  notifications: {
    emailEnabled: { type: Boolean, default: true },
    smsEnabled: { type: Boolean, default: false },
    lowStockAlerts: { type: Boolean, default: true },
    expirationAlerts: { type: Boolean, default: true },
    overdueInvoiceAlerts: { type: Boolean, default: true },
    adminEmails: [String]
  },

  // Configuración de correo
  email: {
    provider: {
      type: String,
      enum: ['smtp', 'sendgrid', 'mailgun', 'ses'],
      default: 'smtp'
    },
    smtp: {
      host: { type: String, default: '' },
      port: { type: Number, default: 587 },
      secure: { type: Boolean, default: false },
      username: { type: String, default: '' },
      password: { type: String, default: '' }
    },
    fromEmail: { type: String, default: '' },
    fromName: { type: String, default: '' }
  },

  // Configuración regional
  regional: {
    timezone: { type: String, default: 'Europe/Madrid' },
    language: { type: String, default: 'es' },
    currency: { type: String, default: 'EUR' },
    dateFormat: { type: String, default: 'DD/MM/YYYY' },
    timeFormat: { type: String, default: 'HH:mm' }
  },

  // Configuración de seguridad
  security: {
    sessionTimeout: { type: Number, default: 3600 }, // en segundos
    passwordMinLength: { type: Number, default: 8 },
    requireStrongPassword: { type: Boolean, default: true },
    enableTwoFactor: { type: Boolean, default: false },
    maxLoginAttempts: { type: Number, default: 5 },
    lockoutDuration: { type: Number, default: 900 } // en segundos
  },

  // Configuración de reportes
  reports: {
    defaultPeriod: {
      type: String,
      enum: ['today', 'week', 'month', 'quarter', 'year'],
      default: 'month'
    },
    enableScheduledReports: { type: Boolean, default: false },
    reportFormat: {
      type: String,
      enum: ['pdf', 'excel', 'csv'],
      default: 'pdf'
    }
  },

  // Módulos habilitados
  modules: {
    assets: { type: Boolean, default: true },
    movements: { type: Boolean, default: true },
    deposits: { type: Boolean, default: true },
    invoicing: { type: Boolean, default: true },
    reports: { type: Boolean, default: true },
    analytics: { type: Boolean, default: true }
  },

  // Configuración de respaldos
  backup: {
    enabled: { type: Boolean, default: false },
    frequency: {
      type: String,
      enum: ['daily', 'weekly', 'monthly'],
      default: 'weekly'
    },
    retentionDays: { type: Number, default: 30 }
  },

  // Mantenimiento
  maintenance: {
    enabled: { type: Boolean, default: false },
    message: { type: String, default: 'System under maintenance' },
    allowedIPs: [String]
  },

  // Auditoría
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Asegurar que solo haya un documento de configuración
settingsSchema.index({ key: 1 }, { unique: true });

// Método estático para obtener la configuración
settingsSchema.statics.getSettings = async function() {
  let settings = await this.findOne({ key: 'assetflow_settings' });

  if (!settings) {
    // Crear configuración por defecto
    settings = new this({
      key: 'assetflow_settings'
    });
    await settings.save();
  }

  return settings;
};

// Método estático para actualizar configuración
settingsSchema.statics.updateSettings = async function(updates, userId) {
  let settings = await this.getSettings();

  Object.keys(updates).forEach(key => {
    if (settings[key] !== undefined) {
      settings[key] = { ...settings[key], ...updates[key] };
    }
  });

  settings.updatedBy = userId;
  return settings.save();
};

// Método para obtener siguiente número de documento
settingsSchema.methods.getNextNumber = async function(documentType) {
  const typeMap = {
    invoice: 'invoices',
    deliveryNote: 'deliveryNotes',
    deposit: 'deposits'
  };

  const type = typeMap[documentType];
  if (!type) {
    throw new Error('Invalid document type');
  }

  const config = this.numbering[type];
  const currentNumber = config.nextNumber;

  // Incrementar contador
  config.nextNumber += 1;
  await this.save();

  // Formatear número
  const paddedNumber = String(currentNumber).padStart(config.length, '0');
  return `${config.prefix}${config.series}${paddedNumber}${config.suffix}`;
};

// Método para validar configuración
settingsSchema.methods.validate = function() {
  const errors = [];

  // Validar email
  if (this.notifications.emailEnabled && !this.email.fromEmail) {
    errors.push('Email notifications enabled but no from email configured');
  }

  // Validar almacén predeterminado
  if (!this.inventory.defaultWarehouse) {
    errors.push('No default warehouse configured');
  }

  return errors;
};

const Settings = mongoose.model('Settings', settingsSchema);

module.exports = Settings;
