# TODO - AssetFlow 3.0

Actualizado: 2025-01-XX

---

## 🚀 Setup Inicial del Proyecto

### Repositorio y Estructura
- [ ] Crear repositorio en GitHub: `assetflow-3.0`
- [ ] Clonar repositorio localmente
- [ ] Ejecutar script `setup-project.sh`
- [ ] Verificar estructura de carpetas creada
- [ ] Inicializar Git con .gitignore configurado
- [ ] Primer commit: "Initial project setup"

### Credenciales y Seguridad
- [ ] Crear carpeta `.credentials/`
- [ ] Copiar clave SSH `id_rsa` a `.credentials/ssh/`
- [ ] Configurar permisos SSH: `chmod 600 .credentials/ssh/id_rsa`
- [ ] Crear archivo `.env` basado en `.env.example`
- [ ] Generar JWT_SECRET seguro (64 caracteres)
- [ ] Verificar que `.credentials/` está en `.gitignore`
- [ ] Configurar backup automático de credenciales

### Servidor de Producción
- [ ] Conectar al servidor: `ssh Admin@167.235.58.24`
- [ ] Instalar Docker y Docker Compose
- [ ] Crear directorio: `/var/www/assetflow/`
- [ ] Configurar dominio: `assetflow.oversunenergy.com`
- [ ] Configurar certificado SSL
- [ ] Abrir puertos en firewall: 80, 443, 3000, 5000, 27017
- [ ] Configurar Nginx como reverse proxy

---

## 📦 Backend - Core Setup

### Configuración Inicial
- [ ] Inicializar proyecto Node.js: `npm init`
- [ ] Instalar dependencias principales:
  - [ ] express (4.18.2)
  - [ ] mongoose (8.0.3)
  - [ ] jsonwebtoken (9.0.2)
  - [ ] bcryptjs (2.4.3)
  - [ ] cors (2.8.5)
  - [ ] dotenv (16.3.1)
  - [ ] express-validator (7.0.1)
  - [ ] morgan (1.10.0)
- [ ] Crear estructura de carpetas backend
- [ ] Configurar `server.js` entry point
- [ ] Configurar conexión a MongoDB
- [ ] Probar conexión exitosa a BD

### Sistema de Autenticación
- [ ] Crear modelo User (schema)
- [ ] Implementar registro de usuarios
- [ ] Implementar login con JWT
- [ ] Crear middleware `authenticate`
- [ ] Crear middleware `authorize` con roles
- [ ] Implementar endpoint `/api/auth/login`
- [ ] Implementar endpoint `/api/auth/register`
- [ ] Implementar endpoint `/api/auth/me`
- [ ] Hash de passwords con bcrypt
- [ ] Validación de inputs con express-validator

### Modelos de Base de Datos (12 modelos)
- [ ] Modelo User (ya creado en autenticación)
- [ ] Modelo Article
- [ ] Modelo Family
- [ ] Modelo Client
- [ ] Modelo Warehouse
- [ ] Modelo Location
- [ ] Modelo Stock
- [ ] Modelo DeliveryNote
- [ ] Modelo Deposit
- [ ] Modelo Invoice
- [ ] Modelo Lot
- [ ] Modelo Settings

### Middleware y Utilidades
- [ ] Middleware de autenticación JWT
- [ ] Middleware de autorización por roles
- [ ] Middleware de manejo de errores
- [ ] Middleware de validación
- [ ] Utilidad para generación de códigos únicos
- [ ] Utilidad para cálculos de facturación
- [ ] Utilidad para envío de emails
- [ ] Logger personalizado

---

## 📦 Backend - Módulos del Sistema

### Assets Module - Artículos y Familias
- [ ] Crear rutas `/api/articles`
- [ ] GET `/api/articles` - Listar artículos
- [ ] GET `/api/articles/:id` - Obtener artículo
- [ ] POST `/api/articles` - Crear artículo
- [ ] PUT `/api/articles/:id` - Actualizar artículo
- [ ] DELETE `/api/articles/:id` - Eliminar artículo
- [ ] Crear rutas `/api/articles/families`
- [ ] GET `/api/articles/families` - Listar familias
- [ ] POST `/api/articles/families` - Crear familia
- [ ] PUT `/api/articles/families/:id` - Actualizar familia
- [ ] DELETE `/api/articles/families/:id` - Eliminar familia
- [ ] Validaciones de código único
- [ ] Validaciones de barcode único

### Movements Module - Albaranes
- [ ] Crear rutas `/api/delivery-notes`
- [ ] GET `/api/delivery-notes` - Listar albaranes
- [ ] GET `/api/delivery-notes/:id` - Obtener albarán
- [ ] POST `/api/delivery-notes` - Crear albarán
- [ ] PUT `/api/delivery-notes/:id` - Actualizar albarán
- [ ] DELETE `/api/delivery-notes/:id` - Eliminar albarán
- [ ] POST `/api/delivery-notes/:id/complete` - Completar albarán
- [ ] GET `/api/delivery-notes/stats` - Estadísticas
- [ ] Lógica de actualización automática de stock
- [ ] Validación de stock disponible (salidas)
- [ ] Sistema FIFO/FEFO para selección de lotes

### Deposits Module - Depósitos
- [ ] Crear rutas `/api/deposits`
- [ ] GET `/api/deposits` - Listar depósitos
- [ ] GET `/api/deposits/:id` - Obtener depósito
- [ ] POST `/api/deposits` - Crear depósito
- [ ] PUT `/api/deposits/:id` - Actualizar depósito
- [ ] DELETE `/api/deposits/:id` - Eliminar depósito
- [ ] POST `/api/deposits/:id/close` - Cerrar depósito
- [ ] GET `/api/deposits/stats` - Estadísticas
- [ ] Auto-generación de número de depósito
- [ ] Lógica de cierre con movimientos

### Invoicing Module - Facturación
- [ ] Crear rutas `/api/invoices`
- [ ] GET `/api/invoices` - Listar facturas
- [ ] GET `/api/invoices/:id` - Obtener factura
- [ ] POST `/api/invoices` - Crear factura
- [ ] PUT `/api/invoices/:id` - Actualizar factura
- [ ] DELETE `/api/invoices/:id` - Eliminar factura
- [ ] POST `/api/invoices/:id/mark-paid` - Marcar como pagada
- [ ] POST `/api/invoices/:id/send` - Enviar por email
- [ ] GET `/api/invoices/stats` - Estadísticas
- [ ] Auto-generación de número de factura
- [ ] Cálculos automáticos (subtotal, IVA, total)
- [ ] Generación de PDF
- [ ] Envío de email con adjunto

### Reports Module - Reportes
- [ ] Crear rutas `/api/reports`
- [ ] GET `/api/reports/dashboard` - Dashboard general
- [ ] GET `/api/reports/inventory` - Reporte de inventario
- [ ] GET `/api/reports/movements` - Reporte de movimientos
- [ ] GET `/api/reports/deposits` - Reporte de depósitos
- [ ] GET `/api/reports/financial` - Reporte financiero
- [ ] GET `/api/reports/clients` - Reporte de clientes
- [ ] Implementar filtros avanzados
- [ ] Cálculo de KPIs
- [ ] Agregaciones de MongoDB
- [ ] Exportación a Excel/PDF/CSV

### Admin Users - Gestión de Usuarios
- [ ] Crear rutas `/api/auth/users`
- [ ] GET `/api/auth/users` - Listar usuarios
- [ ] PUT `/api/auth/users/:id` - Actualizar usuario
- [ ] DELETE `/api/auth/users/:id` - Eliminar usuario
- [ ] POST `/api/auth/users/:id/toggle-status` - Activar/desactivar
- [ ] POST `/api/auth/users/:id/reset-password` - Resetear password
- [ ] GET `/api/audit-logs` - Logs de auditoría
- [ ] GET `/api/access-logs` - Logs de acceso
- [ ] Sistema de auditoría de acciones
- [ ] Registro de login/logout

### Admin Clients - Gestión de Clientes
- [ ] Crear rutas `/api/clients`
- [ ] GET `/api/clients` - Listar clientes
- [ ] GET `/api/clients/:id` - Obtener cliente
- [ ] POST `/api/clients` - Crear cliente
- [ ] PUT `/api/clients/:id` - Actualizar cliente
- [ ] DELETE `/api/clients/:id` - Eliminar cliente
- [ ] GET `/api/clients/:id/warehouses` - Almacenes del cliente
- [ ] POST `/api/clients/:id/warehouses` - Crear almacén
- [ ] Validación de código único
- [ ] Validación de CIF único

### Admin Warehouses - Gestión de Almacenes
- [ ] Crear rutas `/api/warehouses`
- [ ] GET `/api/warehouses/:id` - Obtener almacén
- [ ] PUT `/api/warehouses/:id` - Actualizar almacén
- [ ] DELETE `/api/warehouses/:id` - Eliminar almacén
- [ ] GET `/api/warehouses/:id/locations` - Ubicaciones
- [ ] POST `/api/warehouses/:id/locations` - Crear ubicación
- [ ] PUT `/api/locations/:id` - Actualizar ubicación
- [ ] DELETE `/api/locations/:id` - Eliminar ubicación
- [ ] POST `/api/locations/import` - Importar desde Excel
- [ ] Validación de estructura jerárquica

### Admin Stock - Gestión de Stock
- [ ] Crear rutas `/api/stock`
- [ ] GET `/api/stock/warehouse/:id` - Stock por almacén
- [ ] GET `/api/stock/article/:id` - Stock por artículo
- [ ] GET `/api/stock/lots` - Lotes disponibles
- [ ] GET `/api/stock/movements` - Historial de movimientos
- [ ] POST `/api/stock/transfer` - Transferencia entre almacenes
- [ ] POST `/api/stock/adjust` - Ajuste de stock
- [ ] Lógica de transferencias
- [ ] Validaciones de stock disponible

### Admin Lots - Gestión de Lotes
- [ ] Crear rutas `/api/lots`
- [ ] GET `/api/lots/master` - Listar lotes maestros
- [ ] POST `/api/lots/master` - Crear lote maestro
- [ ] GET `/api/lots/trace/:lotCode` - Trazabilidad
- [ ] GET `/api/lots/export` - Exportar lotes
- [ ] POST `/api/lots/trace/generate` - Generar QR
- [ ] Sistema completo de trazabilidad
- [ ] Generación de códigos QR
- [ ] Exportación de trazabilidad
- [ ] Alertas de caducidad

### Settings - Configuración
- [ ] Crear rutas `/api/settings`
- [ ] GET `/api/settings` - Obtener configuración
- [ ] PUT `/api/settings` - Actualizar configuración
- [ ] GET `/api/settings/company` - Datos de empresa
- [ ] PUT `/api/settings/company` - Actualizar empresa
- [ ] POST `/api/settings/logo` - Subir logo
- [ ] Validación de configuración SMTP
- [ ] Prueba de envío de email

---

## 🎨 Frontend - Core Setup

### Configuración Inicial
- [ ] Inicializar proyecto con Vite: `npm create vite@latest`
- [ ] Seleccionar template: React + TypeScript
- [ ] Instalar dependencias principales:
  - [ ] react (18.2.0)
  - [ ] react-dom (18.2.0)
  - [ ] react-router-dom (6.20.0)
  - [ ] axios (1.6.2)
  - [ ] bootstrap (5.3.2)
  - [ ] react-bootstrap (2.9.1)
- [ ] Integrar plantilla Facit desde `facit-vite/`
- [ ] Configurar estructura de carpetas frontend
- [ ] Configurar vite.config.ts
- [ ] Configurar tsconfig.json

### Integración Facit Template
- [ ] Copiar archivos de plantilla Facit
- [ ] Adaptar estructura a AssetFlow
- [ ] Mantener componentes reutilizables de Facit
- [ ] Adaptar estilos y temas
- [ ] Integrar layout principal
- [ ] Configurar navegación
- [ ] Adaptar dashboard base

### Sistema de Autenticación Frontend
- [ ] Crear Context de autenticación
- [ ] Implementar login page
- [ ] Implementar registro page (opcional)
- [ ] Configurar Axios interceptors
- [ ] Agregar token a headers automáticamente
- [ ] Manejo de errores 401 (redirect a login)
- [ ] Almacenar token en localStorage
- [ ] Crear ProtectedRoute component
- [ ] Implementar logout

### Configuración de API
- [ ] Crear archivo `config/api.ts`
- [ ] Configurar `API_BASE_URL`
- [ ] Crear función `getApiUrl()`
- [ ] Configurar Axios instance
- [ ] Crear services para cada módulo

---

## 🎨 Frontend - Componentes y Páginas

### Layout y Navegación
- [ ] Layout principal con sidebar
- [ ] Header con usuario y logout
- [ ] Sidebar con menú de navegación
- [ ] Breadcrumbs
- [ ] Footer
- [ ] Loading spinner global
- [ ] Toast notifications

### Dashboard Principal
- [ ] KPIs principales (cards)
- [ ] Gráfico de evolución de stock
- [ ] Gráfico de movimientos
- [ ] Top 10 artículos más movidos
- [ ] Distribución por familias
- [ ] Alertas de stock bajo
- [ ] Alertas de caducidad próxima

### Assets Module UI
- [ ] Página listado de artículos
- [ ] Tabla con búsqueda y filtros
- [ ] Modal crear/editar artículo
- [ ] Validación de formularios (Formik + Yup)
- [ ] Confirmación de eliminación
- [ ] Página gestión de familias
- [ ] Modal crear/editar familia
- [ ] Selector de color para familia

### Movements Module UI
- [ ] Página listado de albaranes
- [ ] Filtros por tipo, cliente, estado, fechas
- [ ] Modal crear albarán de entrada
- [ ] Modal crear albarán de salida
- [ ] Lista dinámica de items (agregar/quitar)
- [ ] Selector de artículos con búsqueda
- [ ] Selector de lotes disponibles
- [ ] Selector de ubicaciones
- [ ] Botón completar albarán
- [ ] Vista detalle de albarán
- [ ] Estadísticas y gráficos

### Deposits Module UI
- [ ] Página listado de depósitos
- [ ] Filtros por cliente, estado, fechas
- [ ] Modal crear depósito
- [ ] Lista dinámica de items
- [ ] Vista detalle de depósito
- [ ] Botón cerrar depósito
- [ ] Estadísticas de depósitos

### Invoicing Module UI
- [ ] Página listado de facturas
- [ ] Filtros por cliente, estado, fechas
- [ ] Indicador visual de vencidas
- [ ] Modal crear factura
- [ ] Lista dinámica de líneas
- [ ] Cálculos automáticos en tiempo real
- [ ] Vista detalle de factura
- [ ] Botón marcar como pagada
- [ ] Botón enviar por email
- [ ] Vista previa de PDF
- [ ] Estadísticas financieras

### Reports Module UI
- [ ] Dashboard de reportes
- [ ] Filtros avanzados
- [ ] Reporte de inventario con tabla
- [ ] Reporte de movimientos con gráficos
- [ ] Reporte de depósitos
- [ ] Reporte financiero
- [ ] Reporte de clientes
- [ ] Botones de exportación (Excel, PDF, CSV)

### Admin Users UI
- [ ] Página listado de usuarios
- [ ] Tabla con búsqueda y filtros
- [ ] Modal crear/editar usuario
- [ ] Selector de rol
- [ ] Toggle activar/desactivar
- [ ] Botón resetear password
- [ ] Vista de audit logs
- [ ] Vista de access logs

### Admin Clients UI
- [ ] Página listado de clientes
- [ ] Tabla con búsqueda
- [ ] Modal crear/editar cliente
- [ ] Formulario completo de datos
- [ ] Vista detalle con almacenes
- [ ] Vista de historial de movimientos
- [ ] Vista de facturación

### Admin Warehouses UI
- [ ] Página gestión de almacenes
- [ ] Selector de cliente
- [ ] Lista de almacenes del cliente
- [ ] Modal crear/editar almacén
- [ ] Gestión de ubicaciones
- [ ] Modal crear ubicación
- [ ] Importación masiva desde Excel
- [ ] Mapa visual de almacén (opcional)

### Admin Stock UI
- [ ] Página consulta de stock
- [ ] Selector de cliente y almacén
- [ ] Tabla de stock con cantidades
- [ ] Búsqueda por artículo
- [ ] Vista de ubicaciones
- [ ] Vista de lotes
- [ ] Historial de movimientos
- [ ] Modal crear transferencia

### Admin Lots UI
- [ ] Página gestión de lotes
- [ ] Tabla de lotes maestros
- [ ] Filtros por artículo, estado, fechas
- [ ] Modal crear lote maestro
- [ ] Vista de trazabilidad completa
- [ ] Generación de código QR
- [ ] Exportación de trazabilidad
- [ ] Alertas de caducidad

### Settings UI
- [ ] Página de configuración
- [ ] Tabs para diferentes secciones
- [ ] Sección datos de empresa
- [ ] Upload de logo
- [ ] Sección parámetros de facturación
- [ ] Sección configuración de stock
- [ ] Sección integración SMTP
- [ ] Prueba de envío de email
- [ ] Sección tema visual

---

## 🐳 Docker y Deployment

### Configuración Docker
- [ ] Crear `Dockerfile` para backend
- [ ] Crear `Dockerfile` para frontend
- [ ] Crear `docker-compose.yml`
- [ ] Configurar volúmenes persistentes
- [ ] Configurar redes internas
- [ ] Crear script de build: `build.sh`
- [ ] Crear script de deployment: `deploy.sh`

### Deployment en Servidor
- [ ] Conectar al servidor vía SSH
- [ ] Clonar repositorio en `/var/www/assetflow/`
- [ ] Copiar archivo `.env`
- [ ] Build de imágenes: `docker-compose build`
- [ ] Iniciar contenedores: `docker-compose up -d`
- [ ] Verificar contenedores corriendo
- [ ] Probar acceso a frontend
- [ ] Probar acceso a backend API
- [ ] Verificar conexión a MongoDB
- [ ] Crear usuario admin inicial

### Configuración Nginx
- [ ] Instalar Nginx en servidor
- [ ] Configurar reverse proxy
- [ ] Configurar SSL con Let's Encrypt
- [ ] Redirigir HTTP a HTTPS
- [ ] Configurar proxy_pass a backend
- [ ] Configurar proxy_pass a frontend
- [ ] Reiniciar Nginx

---

## 🔐 Seguridad

### Configuración de Credenciales
- [ ] Verificar `.credentials/` en `.gitignore`
- [ ] Generar nuevo JWT_SECRET
- [ ] Configurar claves SSH
- [ ] Encriptar passwords en MongoDB
- [ ] Configurar CORS correctamente
- [ ] Configurar helmet.js para seguridad
- [ ] Rate limiting en endpoints críticos

### Backups Automáticos
- [ ] Crear script `backup.sh`
- [ ] Configurar cron job en servidor
- [ ] Programar backup diario a las 02:00 AM
- [ ] Crear directorio `/backup/assetflow/`
- [ ] Configurar retención de 30 días
- [ ] Probar restauración de backup
- [ ] Documentar proceso de backup/restore

---

## 🧪 Testing

### Backend Tests
- [ ] Configurar Jest
- [ ] Tests unitarios de modelos
- [ ] Tests unitarios de controllers
- [ ] Tests de integración de API
- [ ] Tests de autenticación
- [ ] Tests de autorización
- [ ] Coverage > 70%

### Frontend Tests
- [ ] Configurar Vitest
- [ ] Tests unitarios de componentes
- [ ] Tests de Context API
- [ ] Tests de hooks personalizados
- [ ] Tests de servicios API
- [ ] Tests E2E con Playwright (opcional)

---

## 📚 Documentación

### Documentación Técnica
- [x] PROJECT.md completo
- [x] TODO.md completo
- [ ] CHANGELOG.md actualizado
- [ ] README.md con instrucciones
- [ ] QUICKSTART.md para inicio rápido
- [ ] DEVELOPMENT.md para desarrolladores
- [ ] API.md con todos los endpoints
- [ ] DATABASE.md con schemas
- [ ] DEPLOYMENT.md con guía de despliegue
- [ ] SECURITY.md con checklist

### Documentación de Usuario
- [ ] Manual de usuario básico
- [ ] Manual de administrador
- [ ] Guía de reportes
- [ ] FAQ (Preguntas frecuentes)
- [ ] Videos tutoriales (opcional)

---

## 🐛 Bugs Conocidos

_No hay bugs reportados todavía_

---

## 💡 Ideas / Mejoras Futuras

- Integración con APIs de transporte
- Sistema de notificaciones push en navegador
- App móvil con React Native
- Reconocimiento de voz para picking
- Integración con balanzas y lectores RFID
- Dashboard personalizable por usuario
- Exportación automatizada programada
- Integración con sistema de contabilidad
- Multi-idioma (i18n)
- Modo offline para tablets en almacén

---

## ✅ Hitos del Proyecto

### Fase 1 - Setup y Backend Core (2 semanas)
- [ ] Repositorio configurado
- [ ] Backend core funcionando
- [ ] Base de datos configurada
- [ ] Autenticación implementada
- [ ] 12 modelos creados
- [ ] Docker configurado

### Fase 2 - Backend Módulos (4 semanas)
- [ ] Assets Module completo
- [ ] Movements Module completo
- [ ] Deposits Module completo
- [ ] Invoicing Module completo
- [ ] Reports Module completo
- [ ] Admin modules completos

### Fase 3 - Frontend Core (2 semanas)
- [ ] Plantilla Facit integrada
- [ ] Login funcionando
- [ ] Dashboard principal
- [ ] Navegación y layout
- [ ] API configuration

### Fase 4 - Frontend Módulos (4 semanas)
- [ ] Assets UI completo
- [ ] Movements UI completo
- [ ] Deposits UI completo
- [ ] Invoicing UI completo
- [ ] Reports UI completo
- [ ] Admin UIs completos

### Fase 5 - Testing y Deploy (2 semanas)
- [ ] Tests backend > 70% coverage
- [ ] Tests frontend básicos
- [ ] Deploy en servidor producción
- [ ] SSL configurado
- [ ] Backups automáticos
- [ ] Documentación completa

### Fase 6 - Usuario Inicial y Ajustes (1 semana)
- [ ] Usuario admin creado
- [ ] Datos de ejemplo cargados
- [ ] Capacitación usuario final
- [ ] Ajustes según feedback
- [ ] Sistema en producción estable

---

**Total estimado**: 15 semanas (~3.5 meses)
**Estado actual**: Fase 0 - Documentación inicial

---

**Última actualización**: 2025-01-XX
**Próxima revisión**: Diaria durante desarrollo activo
