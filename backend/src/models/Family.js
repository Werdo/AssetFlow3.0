const mongoose = require('mongoose');

/**
 * Esquema de Familia de Productos
 * Categorización jerárquica de artículos
 */
const familySchema = new mongoose.Schema({
  // Información básica
  code: {
    type: String,
    required: [true, 'Family code is required'],
    unique: true,
    trim: true,
    uppercase: true,
    index: true
  },
  name: {
    type: String,
    required: [true, 'Family name is required'],
    trim: true,
    index: true
  },
  description: {
    type: String,
    trim: true,
    default: ''
  },

  // Jerarquía (familia padre para subcategorías)
  parent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Family',
    default: null,
    index: true
  },

  // Nivel en la jerarquía (0 = raíz, 1 = nivel 1, etc.)
  level: {
    type: Number,
    min: 0,
    default: 0,
    index: true
  },

  // Path jerárquico (ej: "Electronics/Computers/Laptops")
  path: {
    type: String,
    trim: true,
    default: '',
    index: true
  },

  // Configuración visual
  color: {
    type: String,
    default: '#3B7DDD' // Azul por defecto
  },
  icon: {
    type: String,
    default: 'folder'
  },
  image: {
    url: String,
    alt: String
  },

  // Ordenamiento
  order: {
    type: Number,
    default: 0,
    index: true
  },

  // Estado
  active: {
    type: Boolean,
    default: true,
    index: true
  },

  // Metadatos para SEO o exportación
  metadata: {
    keywords: [String],
    tags: [String]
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
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Índices compuestos
familySchema.index({ code: 1, active: 1 });
familySchema.index({ name: 1, active: 1 });
familySchema.index({ parent: 1, active: 1 });
familySchema.index({ level: 1, order: 1 });

// Virtual para subfamilias
familySchema.virtual('children', {
  ref: 'Family',
  localField: '_id',
  foreignField: 'parent'
});

// Virtual para artículos de esta familia
familySchema.virtual('articles', {
  ref: 'Article',
  localField: '_id',
  foreignField: 'family'
});

// Método para obtener la ruta completa de nombres
familySchema.methods.getFullPath = async function() {
  let currentFamily = this;
  const pathArray = [currentFamily.name];

  while (currentFamily.parent) {
    currentFamily = await mongoose.model('Family').findById(currentFamily.parent);
    if (currentFamily) {
      pathArray.unshift(currentFamily.name);
    } else {
      break;
    }
  }

  return pathArray.join(' > ');
};

// Método para verificar si es familia raíz
familySchema.methods.isRoot = function() {
  return this.parent === null || this.parent === undefined;
};

// Método para verificar si tiene hijos
familySchema.methods.hasChildren = async function() {
  const count = await mongoose.model('Family').countDocuments({ parent: this._id });
  return count > 0;
};

// Método para obtener todos los descendientes
familySchema.methods.getAllDescendants = async function() {
  const descendants = [];
  const children = await mongoose.model('Family').find({ parent: this._id });

  for (const child of children) {
    descendants.push(child);
    const childDescendants = await child.getAllDescendants();
    descendants.push(...childDescendants);
  }

  return descendants;
};

// Pre-save hook para calcular nivel y path
familySchema.pre('save', async function(next) {
  try {
    if (this.parent) {
      const parentFamily = await mongoose.model('Family').findById(this.parent);
      if (!parentFamily) {
        return next(new Error('Parent family not found'));
      }

      this.level = parentFamily.level + 1;
      this.path = parentFamily.path ? `${parentFamily.path}/${this.code}` : this.code;
    } else {
      this.level = 0;
      this.path = this.code;
    }

    next();
  } catch (error) {
    next(error);
  }
});

// Pre-remove hook para verificar que no tenga hijos o artículos
familySchema.pre('remove', async function(next) {
  try {
    // Verificar si tiene subfamilias
    const childrenCount = await mongoose.model('Family').countDocuments({ parent: this._id });
    if (childrenCount > 0) {
      return next(new Error('Cannot delete family with children. Delete children first.'));
    }

    // Verificar si tiene artículos
    const Article = mongoose.model('Article');
    const articlesCount = await Article.countDocuments({ family: this._id });
    if (articlesCount > 0) {
      return next(new Error('Cannot delete family with articles. Reassign or delete articles first.'));
    }

    next();
  } catch (error) {
    next(error);
  }
});

// Método estático para obtener árbol completo
familySchema.statics.getTree = async function(parentId = null) {
  const families = await this.find({ parent: parentId, active: true })
    .sort({ order: 1, name: 1 })
    .lean();

  for (const family of families) {
    family.children = await this.getTree(family._id);
  }

  return families;
};

// Método estático para obtener familias raíz
familySchema.statics.getRoots = async function() {
  return this.find({ parent: null, active: true })
    .sort({ order: 1, name: 1 });
};

const Family = mongoose.model('Family', familySchema);

module.exports = Family;
