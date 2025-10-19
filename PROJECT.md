# PROYECTO: AssetFlow 3.0

> **⚠️ ESTE ES EL DOCUMENTO PRINCIPAL DEL PROYECTO**
> Claude Code debe leer esto ANTES de cualquier acción

---

## 📌 INFORMACIÓN GENERAL

**Nombre**: AssetFlow 3.0
**Versión**: 3.0.0
**Fecha Inicio**: 2025-01-XX
**Estado**: En desarrollo inicial
**Responsable**: ppelaez
**Organización**: Oversun Energy
**Dominio**: assetflow.oversunenergy.com

---

## 🎯 OBJETIVO DEL PROYECTO

AssetFlow 3.0 es un **sistema integral de gestión de activos** diseñado específicamente para la administración de oficinas postales. El sistema permite la gestión completa de inventarios, movimientos de mercancía, depósitos, facturación y reportes analíticos.

**Problema que resuelve**:
- Gestión manual e ineficiente de inventarios en oficinas postales
- Falta de trazabilidad en movimientos de mercancía
- Control deficiente de depósitos y almacenamiento temporal
- Facturación manual propensa a errores
- Ausencia de reportes y analytics en tiempo real

**Valor aportado**:
- Control total del inventario con trazabilidad por lotes
- Gestión multi-almacén con ubicaciones jerárquicas
- Sistema completo de albaranes de entrada/salida
- Facturación automatizada con cálculos integrados
- Dashboard con métricas en tiempo real y reportes detallados
- Sistema de roles y permisos (Admin, Manager, User)
- Auditoría completa de todas las acciones del sistema

---

## 🏗️ ARQUITECTURA

### Stack Tecnológico
```yaml
# Frontend
framework: React 18.2 con TypeScript
build_tool: Vite 5.0
ui_library: Bootstrap 5.3.2 + React Bootstrap 2.9.1
plantilla: Facit Template (facit-vite/)
estado: Context API + Local State
http_client: Axios 1.6.2
routing: React Router DOM 6.20.0
charts: ApexCharts 3.44.0 + Recharts 2.10.3

# Backend
runtime: Node.js (Latest LTS)
framework: Express.js 4.18.2
odm: Mongoose 8.0.3
auth: JWT (jsonwebtoken 9.0.2)
password_hash: bcryptjs 2.4.3
validation: express-validator 7.0.1

# Base de datos
database: MongoDB 6.0
auth_mechanism: SCRAM-SHA-256
auth_source: admin

# Containerización
orchestration: Docker Compose
volumes: Persistentes para datos
networks: Internas para comunicación entre servicios

# Servidor
host: 167.235.58.24
os: Ubuntu 24.04
dominio: assetflow.oversunenergy.com
ssl: Configurado con certificado válido
```

### Componentes Principales
1. **Frontend (React + Facit Template)**: Interfaz de usuario responsive con plantilla Facit integrada
2. **Backend (Express.js)**: API REST con autenticación JWT y sistema de permisos
3. **MongoDB**: Base de datos NoSQL con 12 modelos principales
4. **Docker Compose**: Orquestación de contenedores para fácil deployment

### Diagrama de Arquitectura
```
┌────────────────────────────────────────────────────────────┐
│                 AssetFlow 3.0 System                       │
├────────────────────────────────────────────────────────────┤
│                                                            │
│  ┌──────────────┐     ┌──────────────┐    ┌──────────┐   │
│  │   Frontend   │────▶│   Backend    │───▶│ MongoDB  │   │
│  │  React/Vite  │◀────│  Express.js  │◀───│ Database │   │
│  │ Facit Tmpl   │     │  Port: 5000  │    │Port:27017│   │
│  │  Port: 3000  │     └──────────────┘    └──────────┘   │
│  └──────────────┘              │                          │
│         │                      │                          │
│         │                      │                          │
│         └──────────────────────┴──────────────────────────┤
│                            │                              │
│                     ┌──────▼────────┐                     │
│                     │    Docker     │                     │
│                     │    Compose    │                     │
│                     └───────────────┘                     │
└────────────────────────────────────────────────────────────┘
           │                                        │
           ▼                                        ▼
    Usuario Final                          Dominio SSL
  (Web Browser)                    assetflow.oversunenergy.com
```

---

## 📋 FUNCIONALIDADES

### Core Features (Obligatorias)

#### 1. Sistema de Autenticación y Usuarios
**Descripción**: Sistema completo de login/logout con JWT y gestión de usuarios
**Prioridad**: Alta
**Estado**: Pendiente
**Detalles**:
- Input esperado: Email y password en formulario de login
- Output esperado: JWT token válido por 7 días
- Validaciones: 
  - Email válido y único
  - Password mínimo 8 caracteres
  - Usuario activo en sistema
- Casos de error: 
  - Usuario no encontrado
  - Password incorrecto
  - Usuario inactivo
  - Token expirado
- Roles: Admin, Manager, User

#### 2. Assets Module (Artículos y Familias)
**Descripción**: Gestión completa del catálogo de productos con categorización por familias
**Prioridad**: Alta
**Estado**: Pendiente
**Detalles**:
- CRUD completo de artículos con:
  - Código único
  - Nombre y descripción
  - Familia asociada
  - Stock mínimo/máximo
  - Precios de compra/venta
  - Código de barras
  - Estado activo/inactivo
- CRUD de familias con código, nombre, descripción y color
- Búsqueda y filtros avanzados
- Importación masiva desde Excel
- Generación de códigos de barras

#### 3. Movements Module (Albaranes)
**Descripción**: Sistema de albaranes de entrada y salida con trazabilidad completa
**Prioridad**: Alta
**Estado**: Pendiente
**Detalles**:
- Albaranes de entrada:
  - Selección de cliente
  - Fecha y referencia
  - Múltiples artículos con cantidad, lote, caducidad, ubicación
- Albaranes de salida:
  - Validación de stock disponible
  - Selección automática de lotes (FIFO/FEFO)
- Estados: Pendiente, Completado
- Actualización automática de stock al completar
- Estadísticas y gráficos de tendencias

#### 4. Deposits Module (Depósitos)
**Descripción**: Gestión de almacenamiento temporal de mercancía
**Prioridad**: Media
**Estado**: Pendiente
**Detalles**:
- Crear depósitos con número auto-generado
- Múltiples artículos por depósito
- Estados: Abierto, Cerrado
- Cierre de depósito con generación de movimientos
- Tiempo de permanencia
- Estadísticas de depósitos activos

#### 5. Invoicing Module (Facturación)
**Descripción**: Sistema completo de generación y gestión de facturas
**Prioridad**: Media
**Estado**: Pendiente
**Detalles**:
- Crear facturas con número auto-generado
- Múltiples líneas con concepto, cantidad, precio, descuento, IVA
- Cálculos automáticos de subtotales y totales
- Estados: Pendiente, Pagada, Vencida
- Marcar como pagada con fecha
- Envío por email con PDF adjunto
- Indicadores visuales de facturas vencidas

#### 6. Reports Module (Reportes y Analytics)
**Descripción**: Dashboard con métricas en tiempo real y reportes detallados
**Prioridad**: Media
**Estado**: Pendiente
**Detalles**:
- Dashboard general con KPIs principales
- Reporte de inventario por almacén/familia/artículo
- Reporte de movimientos con filtros avanzados
- Reporte de depósitos activos e históricos
- Reporte financiero con facturación
- Reporte de clientes con actividad
- Exportación a Excel, PDF, CSV

#### 7. Admin Users (Gestión de Usuarios)
**Descripción**: Panel de administración de usuarios del sistema
**Prioridad**: Alta
**Estado**: Pendiente
**Detalles**:
- CRUD de usuarios
- Asignación de roles
- Activar/desactivar usuarios
- Reseteo de contraseñas
- Audit logs de acciones
- Access logs de login/logout

#### 8. Admin Clients (Gestión de Clientes)
**Descripción**: Gestión de clientes del sistema
**Prioridad**: Alta
**Estado**: Pendiente
**Detalles**:
- CRUD completo con código, nombre, CIF, dirección, contacto
- Vista de almacenes asociados
- Historial de movimientos
- Facturación total

#### 9. Admin Warehouses (Gestión de Almacenes)
**Descripción**: Gestión de almacenes y ubicaciones
**Prioridad**: Alta
**Estado**: Pendiente
**Detalles**:
- CRUD de almacenes por cliente
- Gestión de ubicaciones jerárquicas (Pasillo-Estantería-Nivel-Posición)
- Importación masiva de ubicaciones desde Excel
- Mapa visual de almacén con ocupación
- Tipos: General, Refrigerado, Congelado

#### 10. Admin Stock (Gestión de Stock)
**Descripción**: Consulta y gestión de stock en tiempo real
**Prioridad**: Alta
**Estado**: Pendiente
**Detalles**:
- Consulta por almacén con cantidades y ubicaciones
- Búsqueda por código/nombre/familia
- Historial de movimientos
- Transferencias entre almacenes
- Ajustes de stock

#### 11. Admin Lots (Gestión de Lotes)
**Descripción**: Sistema de trazabilidad completo por lotes
**Prioridad**: Alta
**Estado**: Pendiente
**Detalles**:
- CRUD de lotes maestros
- Trazabilidad completa del lote (entrada, salida, ubicaciones, clientes)
- Alertas de caducidad
- Generación de códigos QR
- Exportación de trazabilidad a PDF/Excel

#### 12. Settings (Configuración del Sistema)
**Descripción**: Panel de configuración global
**Prioridad**: Media
**Estado**: Pendiente
**Detalles**:
- Datos de empresa
- Parámetros de facturación (series, numeración, IVA)
- Configuración de stock (FIFO/FEFO, alertas)
- Integración SMTP
- Tema visual y personalización

### Features Adicionales (Opcionales)
- [ ] Integración con APIs de transporte
- [ ] Sistema de notificaciones push
- [ ] App móvil (React Native)
- [ ] Reconocimiento de voz para picking
- [ ] Integración con balanzas y lectores RFID

---

## 🔌 INTEGRACIONES

### APIs Externas
1. **Email (SMTP)**
   - Endpoint: smtp.dondominio.com
   - Autenticación: Usuario/Password
   - Puerto: 465 (SSL) / 587 (TLS)
   - Documentación: Interno
   - Límites: Sin límite (servidor propio)

### Servicios Internos
- MongoDB para persistencia de datos
- Sistema de archivos local para uploads
- Sistema de logs para auditoría

---

## 📊 BASE DE DATOS

### Modelos/Tablas Principales

#### Tabla: `users`
```javascript
{
  _id: ObjectId,
  name: String (required),
  email: String (required, unique),
  password: String (required, hashed),
  role: Enum ['admin', 'manager', 'user'] (default: 'user'),
  active: Boolean (default: true),
  createdAt: Date,
  updatedAt: Date
}

Indexes:
- email: unique
```

#### Tabla: `articles`
```javascript
{
  _id: ObjectId,
  code: String (required, unique),
  name: String (required),
  description: String,
  family: ObjectId (ref: 'Family'),
  minStock: Number (default: 0),
  maxStock: Number (default: 0),
  purchasePrice: Number (default: 0),
  salePrice: Number (default: 0),
  barcode: String (unique, sparse),
  active: Boolean (default: true),
  createdBy: ObjectId (ref: 'User'),
  createdAt: Date,
  updatedAt: Date
}

Indexes:
- code: unique
- name: 1
- family: 1
- barcode: unique, sparse
```

#### Tabla: `families`
```javascript
{
  _id: ObjectId,
  code: String (required, unique),
  name: String (required),
  description: String,
  color: String (default: '#007bff'),
  active: Boolean (default: true),
  createdAt: Date,
  updatedAt: Date
}

Indexes:
- code: unique
```

#### Tabla: `clients`
```javascript
{
  _id: ObjectId,
  code: String (required, unique),
  name: String (required),
  cif: String (unique, sparse),
  address: String,
  city: String,
  postalCode: String,
  province: String,
  country: String (default: 'España'),
  phone: String,
  email: String,
  contactPerson: String,
  notes: String,
  active: Boolean (default: true),
  createdBy: ObjectId (ref: 'User'),
  createdAt: Date,
  updatedAt: Date
}

Indexes:
- code: unique
- cif: unique, sparse
- name: 1
```

#### Tabla: `warehouses`
```javascript
{
  _id: ObjectId,
  code: String (required),
  name: String (required),
  client: ObjectId (ref: 'Client', required),
  address: String,
  city: String,
  postalCode: String,
  province: String,
  totalCapacity: Number,
  type: Enum ['general', 'refrigerated', 'frozen'] (default: 'general'),
  active: Boolean (default: true),
  createdBy: ObjectId (ref: 'User'),
  createdAt: Date,
  updatedAt: Date
}

Indexes:
- {client: 1, code: 1}: unique
- client: 1
```

#### Tabla: `locations`
```javascript
{
  _id: ObjectId,
  warehouse: ObjectId (ref: 'Warehouse', required),
  code: String (required),
  aisle: String,
  shelf: String,
  level: String,
  position: String,
  capacity: Number,
  occupied: Number (default: 0),
  type: Enum ['standard', 'bulk', 'picking'] (default: 'standard'),
  active: Boolean (default: true),
  createdAt: Date,
  updatedAt: Date
}

Indexes:
- {warehouse: 1, code: 1}: unique
- warehouse: 1
```

#### Tabla: `stock`
```javascript
{
  _id: ObjectId,
  article: ObjectId (ref: 'Article', required),
  warehouse: ObjectId (ref: 'Warehouse', required),
  location: ObjectId (ref: 'Location'),
  lot: String,
  quantity: Number (required, default: 0),
  expiryDate: Date,
  createdAt: Date,
  updatedAt: Date
}

Indexes:
- {article: 1, warehouse: 1, lot: 1, location: 1}: unique
- article: 1
- warehouse: 1
- lot: 1
```

#### Tabla: `deliveryNotes`
```javascript
{
  _id: ObjectId,
  type: Enum ['entry', 'exit'] (required),
  client: ObjectId (ref: 'Client', required),
  reference: String (required),
  date: Date (required),
  status: Enum ['pending', 'completed'] (default: 'pending'),
  items: [{
    article: ObjectId (ref: 'Article', required),
    quantity: Number (required),
    lot: String,
    expiryDate: Date,
    location: ObjectId (ref: 'Location')
  }],
  totalQuantity: Number,
  notes: String,
  createdBy: ObjectId (ref: 'User'),
  completedAt: Date,
  createdAt: Date,
  updatedAt: Date
}

Indexes:
- {client: 1, reference: 1}: unique
- {type: 1, status: 1}
- date: 1
```

#### Tabla: `deposits`
```javascript
{
  _id: ObjectId,
  client: ObjectId (ref: 'Client', required),
  depositNumber: String (required, unique),
  startDate: Date (required),
  endDate: Date,
  status: Enum ['open', 'closed'] (default: 'open'),
  items: [{
    article: ObjectId (ref: 'Article', required),
    quantity: Number (required),
    lot: String,
    location: ObjectId (ref: 'Location')
  }],
  notes: String,
  createdBy: ObjectId (ref: 'User'),
  closedBy: ObjectId (ref: 'User'),
  createdAt: Date,
  updatedAt: Date
}

Indexes:
- depositNumber: unique
- {client: 1, status: 1}
- startDate: 1
```

#### Tabla: `invoices`
```javascript
{
  _id: ObjectId,
  client: ObjectId (ref: 'Client', required),
  invoiceNumber: String (required, unique),
  date: Date (required),
  dueDate: Date (required),
  status: Enum ['pending', 'paid', 'overdue'] (default: 'pending'),
  items: [{
    concept: String (required),
    quantity: Number (required),
    unitPrice: Number (required),
    discount: Number (default: 0),
    vat: Number (default: 21),
    total: Number (required)
  }],
  subtotal: Number (required),
  discountTotal: Number (default: 0),
  taxableBase: Number (required),
  vatTotal: Number (required),
  total: Number (required),
  notes: String,
  paymentDate: Date,
  createdBy: ObjectId (ref: 'User'),
  sentAt: Date,
  createdAt: Date,
  updatedAt: Date
}

Indexes:
- invoiceNumber: unique
- {client: 1, status: 1}
- date: 1
- dueDate: 1
```

#### Tabla: `lots`
```javascript
{
  _id: ObjectId,
  code: String (required, unique),
  article: ObjectId (ref: 'Article', required),
  manufacturingDate: Date,
  expiryDate: Date,
  totalQuantity: Number (required),
  currentQuantity: Number (required),
  supplier: String,
  status: Enum ['active', 'depleted', 'expired'] (default: 'active'),
  createdBy: ObjectId (ref: 'User'),
  createdAt: Date,
  updatedAt: Date
}

Indexes:
- code: unique
- article: 1
- expiryDate: 1
```

#### Tabla: `settings`
```javascript
{
  _id: ObjectId,
  company: {
    name: String,
    legalName: String,
    cif: String,
    address: String,
    phone: String,
    email: String,
    logo: String
  },
  invoicing: {
    series: String,
    nextNumber: Number,
    defaultVat: Number,
    paymentTerms: Number
  },
  stock: {
    valuationMethod: Enum ['FIFO', 'FEFO', 'Average'],
    lowStockAlert: Boolean,
    expiryThreshold: Number
  },
  smtp: {
    host: String,
    port: Number,
    user: String,
    password: String,
    from: String
  },
  theme: {
    primaryColor: String,
    secondaryColor: String
  },
  updatedAt: Date
}
```

### Relaciones
- users → articles (createdBy) - 1:N
- users → clients (createdBy) - 1:N
- users → warehouses (createdBy) - 1:N
- users → deliveryNotes (createdBy) - 1:N
- users → deposits (createdBy/closedBy) - 1:N
- users → invoices (createdBy) - 1:N
- users → lots (createdBy) - 1:N
- families → articles (family) - 1:N
- clients → warehouses (client) - 1:N
- clients → deliveryNotes (client) - 1:N
- clients → deposits (client) - 1:N
- clients → invoices (client) - 1:N
- warehouses → locations (warehouse) - 1:N
- warehouses → stock (warehouse) - 1:N
- articles → stock (article) - 1:N
- articles → lots (article) - 1:N
- locations → stock (location) - 1:N
- articles → deliveryNotes.items (article) - 1:N
- locations → deliveryNotes.items (location) - 1:N
- articles → deposits.items (article) - 1:N
- locations → deposits.items (location) - 1:N

---

## 🔐 SEGURIDAD Y CREDENCIALES

### Variables de Entorno Requeridas
```bash
# MongoDB
MONGO_ROOT_USERNAME=admin
MONGO_ROOT_PASSWORD=assetflow2025secure
MONGODB_URI=mongodb://admin:assetflow2025secure@mongodb:27017/assetflow?authSource=admin

# Backend
BACKEND_PORT=5000
NODE_ENV=production

# JWT
JWT_SECRET=[GENERADO - 64 caracteres seguros]
JWT_EXPIRE=7d

# Frontend
VITE_API_URL=https://assetflow.oversunenergy.com/api
FRONTEND_PORT=3000

# Email SMTP
SMTP_HOST=smtp.dondominio.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=admin@things360.io
SMTP_PASSWORD=@S1i9m8o1n
SMTP_FROM=AssetFlow <admin@things360.io>

# Servidor
SERVER_HOST=167.235.58.24
SERVER_USER=Admin
SERVER_PASSWORD=bb474edf
SSH_KEY_PATH=./id_rsa

# Dominio
DOMAIN=assetflow.oversunenergy.com
SSL_ENABLED=true
```

### Claves SSH Necesarias
- `id_rsa`: Para conectar a servidor de producción (YA PROPORCIONADA)
- Ubicación: `.credentials/ssh/id_rsa`

---

## 🚀 DEPLOYMENT

### Ambientes

#### Development
```bash
# Iniciar servidor local
cd backend && npm run dev
cd frontend && npm run dev
```

#### Production
```bash
# Desplegar a producción
ssh Admin@167.235.58.24
cd /var/www/assetflow
docker-compose up -d --build

# URL: https://assetflow.oversunenergy.com
```

### Checklist de Deployment
- [ ] Servidor configurado (Ubuntu 24.04)
- [ ] Docker y Docker Compose instalados
- [ ] Dominio apuntando a 167.235.58.24
- [ ] Certificado SSL configurado
- [ ] Variables de entorno configuradas
- [ ] MongoDB inicializado
- [ ] Usuario admin creado (ppelaez@oversunenergy.com)
- [ ] Backup automático configurado
- [ ] Tests pasando
- [ ] Documentación actualizada

---

## 🧪 TESTING

### Estrategia de Tests
```yaml
unit_tests: recomendado (coverage > 70%)
integration_tests: obligatorio para API
e2e_tests: recomendado
performance_tests: opcional
```

### Ejecutar Tests
```bash
# Backend tests
cd backend && npm test

# Frontend tests
cd frontend && npm test

# E2E tests
npm run test:e2e
```

---

## 📈 MONITOREO Y LOGS

### Métricas Importantes
- Tiempo de respuesta API < 300ms
- Disponibilidad > 99.5%
- Errores < 1%

### Logs
- **Ubicación**: `.logs/` y Docker logs
- **Formato**: JSON estructurado
- **Nivel**: INFO | WARNING | ERROR | CRITICAL
- **Rotación**: Diaria con retención de 30 días

---

## 📄 AUTOMATIZACIONES

### Backups Automáticos
**Cuándo**: Todos los días a las 02:00 AM
**Qué genera**: 
- Dump completo de MongoDB
- Archivos de configuración críticos
- Logs de los últimos 7 días

**Script**: `scripts/backup.sh`
**Comando**: `bash scripts/backup.sh`
**Ubicación**: `/backup/assetflow/YYYY-MM-DD/`
**Retención**: 30 días

### Reportes Automáticos
**Cuándo**: Lunes a las 08:00 AM
**Qué genera**: Resumen semanal de actividad
**Script**: `scripts/weekly-report.js`

---

## 📝 CONVENCIONES DE CÓDIGO

### Nomenclatura
```javascript
// Archivos
user-controller.js          // kebab-case

// Componentes React
UserProfile.tsx             // PascalCase

// Funciones/métodos
getUserById()               // camelCase

// Variables
const userName = "Juan"     // camelCase

// Constantes
const MAX_RETRIES = 3       // UPPER_SNAKE_CASE

// Interfaces TypeScript
interface IUser {}          // PascalCase con prefijo I

// Types TypeScript
type UserRole = string      // PascalCase
```

### Estructura de Archivos Frontend
```
frontend/
├── src/
│   ├── components/         # Componentes reutilizables
│   ├── pages/              # Páginas/Vistas principales
│   │   ├── modules/        # Módulos del sistema
│   │   └── admin/          # Panels de administración
│   ├── contexts/           # Context API
│   ├── hooks/              # Custom hooks
│   ├── services/           # Servicios API
│   ├── utils/              # Utilidades
│   ├── config/             # Configuración
│   └── assets/             # Imágenes, fonts, etc.
└── public/
```

### Estructura de Archivos Backend
```
backend/
├── src/
│   ├── controllers/        # Controladores
│   ├── models/             # Modelos Mongoose
│   ├── routes/             # Rutas Express
│   ├── middleware/         # Middlewares
│   ├── services/           # Lógica de negocio
│   ├── utils/              # Utilidades
│   ├── config/             # Configuración
│   └── server.js           # Entry point
```

---

## 🛠 DEBUGGING

### Logs de Debug
```bash
# Activar modo debug
DEBUG=assetflow:* npm start

# Ver logs en tiempo real
tail -f .logs/session-*.log

# Ver logs de Docker
docker logs assetflow-backend -f
```

### Common Issues
1. **Error: ECONNREFUSED MongoDB**: Verificar que MongoDB esté corriendo
2. **Error: Invalid token**: Token JWT expirado, hacer login nuevamente
3. **Error: Port already in use**: Otro proceso usando el puerto, matar el proceso

---

## 📚 RECURSOS

### Documentación
- [Arquitectura](docs/ARCHITECTURE.md)
- [API Reference](docs/API.md)
- [Database](docs/DATABASE.md)
- [Deployment Guide](docs/DEPLOYMENT.md)
- [Development Guide](docs/DEVELOPMENT.md)
- [Security Checklist](docs/SECURITY.md)

### Enlaces Útiles
- Repositorio: https://github.com/werdo/assetflow-3.0
- Producción: https://assetflow.oversunenergy.com
- Servidor: 167.235.58.24
- Plantilla Facit: ./facit-vite/

---

## ⚠️ RESTRICCIONES Y LIMITACIONES

### No Hacer
- ❌ No hardcodear credenciales en código
- ❌ No hacer push directo a `main`
- ❌ No modificar BD en producción manualmente sin backup
- ❌ No ignorar tests fallidos
- ❌ No desplegar sin revisar CHANGELOG
- ❌ No commitear archivos de `.credentials/`
- ❌ No usar `console.log` en producción (usar logger)

### Siempre Hacer
- ✅ Usar feature branches (feature/nombre-feature)
- ✅ Escribir tests para nuevo código
- ✅ Documentar cambios en CHANGELOG.md
- ✅ Actualizar TODO.md con progreso
- ✅ Revisar código antes de PR
- ✅ Hacer backup antes de cambios críticos
- ✅ Actualizar este documento si cambia algo importante

---

## 📄 MANTENIMIENTO

### Actualizaciones Regulares
- **Dependencias**: Mensual (primer lunes del mes)
- **Seguridad**: Inmediata (en cuanto se detecte vulnerabilidad)
- **Documentación**: Con cada feature (obligatorio)

### Backup de Credenciales
- Ubicación: Servidor seguro (no commitear)
- Frecuencia: Mensual + después de cambios
- Responsable: ppelaez

---

## 📞 CONTACTOS

- **Project Owner**: ppelaez@oversunenergy.com
- **Tech Lead**: ppelaez@oversunenergy.com
- **DevOps**: Admin (167.235.58.24)
- **Organización**: Oversun Energy

---

## 📝 HISTORIAL DE CAMBIOS DEL DOCUMENTO

| Fecha | Versión | Cambios | Autor |
|-------|---------|---------|-------|
| 2025-01-XX | 1.0.0 | Creación inicial del documento | Claude Code |

---

**Última actualización**: 2025-01-XX
**Versión del documento**: 1.0.0
**Revisado por**: ppelaez
