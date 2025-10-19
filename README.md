# AssetFlow 3.0

> **Sistema Integral de Gestión de Activos para Oficinas Postales**

![Version](https://img.shields.io/badge/version-3.0.0-blue.svg)
![Status](https://img.shields.io/badge/status-en_desarrollo-yellow.svg)
![License](https://img.shields.io/badge/license-Proprietary-red.svg)

---

## 📋 Descripción

AssetFlow 3.0 es un sistema completo de gestión de activos diseñado específicamente para la administración de oficinas postales. Ofrece control total sobre inventarios, movimientos de mercancía, depósitos temporales, facturación y reportes analíticos en tiempo real.

**Características Principales:**
- ✅ Gestión de artículos y familias con categorización
- ✅ Sistema de albaranes de entrada/salida con trazabilidad
- ✅ Control de depósitos temporales con estados
- ✅ Facturación automatizada con cálculos integrados
- ✅ Dashboard con métricas en tiempo real
- ✅ Gestión multi-almacén con ubicaciones jerárquicas
- ✅ Trazabilidad completa por lotes (FIFO/FEFO)
- ✅ Sistema de roles y permisos (Admin, Manager, User)
- ✅ Auditoría completa de acciones del sistema

---

## 🏗️ Arquitectura

### Stack Tecnológico

**Frontend:**
- React 18.2 + TypeScript
- Vite 5.0 (Build tool)
- Bootstrap 5.3.2 + React Bootstrap
- Plantilla Facit integrada
- Axios + React Router DOM

**Backend:**
- Node.js (LTS)
- Express.js 4.18.2
- Mongoose 8.0.3 (ODM para MongoDB)
- JWT para autenticación
- bcryptjs para encriptación

**Base de Datos:**
- MongoDB 6.0

**Infraestructura:**
- Docker + Docker Compose
- Nginx (Reverse proxy)
- SSL con Let's Encrypt

---

## 🚀 Inicio Rápido

### Prerrequisitos

- Node.js 18+
- Docker y Docker Compose
- Git
- Acceso al servidor: `167.235.58.24`

### Instalación Local (Desarrollo)

```bash
# 1. Clonar repositorio
git clone https://github.com/werdo/assetflow-3.0.git
cd assetflow-3.0

# 2. Configurar variables de entorno
cp .env.example .env
# Editar .env con tus valores

# 3. Instalar dependencias backend
cd backend
npm install

# 4. Instalar dependencias frontend
cd ../frontend
npm install

# 5. Iniciar backend (terminal 1)
cd backend
npm run dev

# 6. Iniciar frontend (terminal 2)
cd frontend
npm run dev
```

**Acceder a:** `http://localhost:3000`

### Instalación con Docker (Producción)

```bash
# 1. Clonar repositorio
git clone https://github.com/werdo/assetflow-3.0.git
cd assetflow-3.0

# 2. Configurar variables de entorno
cp .env.production .env

# 3. Build y ejecutar contenedores
docker-compose up -d --build

# 4. Verificar estado
docker-compose ps
```

**Acceder a:** `https://assetflow.oversunenergy.com`

---

## 📦 Módulos del Sistema

### 1. **Assets Module** - Artículos y Familias
Gestión completa del catálogo de productos con categorización por familias, códigos de barras, precios y estados.

### 2. **Movements Module** - Albaranes
Sistema de albaranes de entrada y salida con actualización automática de stock, selección FIFO/FEFO de lotes y trazabilidad completa.

### 3. **Deposits Module** - Depósitos
Control de almacenamiento temporal con fechas de inicio/cierre, estados y generación automática de movimientos.

### 4. **Invoicing Module** - Facturación
Generación y gestión de facturas con cálculos automáticos, envío por email y control de pagos.

### 5. **Reports Module** - Reportes y Analytics
Dashboard con KPIs, gráficos interactivos y exportación a Excel/PDF/CSV.

### 6. **Admin Users** - Gestión de Usuarios
Panel de administración con roles, permisos, audit logs y access logs.

### 7. **Admin Clients** - Gestión de Clientes
CRUD completo de clientes con historial de movimientos y facturación.

### 8. **Admin Warehouses** - Gestión de Almacenes
Almacenes multi-cliente con ubicaciones jerárquicas e importación masiva.

### 9. **Admin Stock** - Gestión de Stock
Consulta en tiempo real, transferencias entre almacenes y ajustes de inventario.

### 10. **Admin Lots** - Gestión de Lotes
Trazabilidad end-to-end con códigos QR y alertas de caducidad.

### 11. **Settings** - Configuración
Panel de configuración global del sistema, empresa, facturación, stock e integraciones.

---

## 🔐 Seguridad

- Autenticación JWT con tokens de 7 días
- Passwords encriptados con bcryptjs
- Sistema de roles y permisos
- Audit logs de todas las acciones
- Rate limiting en endpoints críticos
- Validación de inputs con express-validator
- CORS configurado correctamente
- SSL/TLS en producción

---

## 📚 Documentación

- **[PROJECT.md](./PROJECT.md)** - Documento principal del proyecto
- **[QUICKSTART.md](./QUICKSTART.md)** - Guía de inicio rápido
- **[DEVELOPMENT.md](./DEVELOPMENT.md)** - Guía para desarrolladores
- **[API.md](./API.md)** - Documentación completa de la API
- **[DATABASE.md](./DATABASE.md)** - Schemas y relaciones de BD
- **[DEPLOYMENT.md](./DEPLOYMENT.md)** - Guía de despliegue
- **[SECURITY.md](./SECURITY.md)** - Checklist de seguridad
- **[TODO.md](./TODO.md)** - Lista de tareas y roadmap
- **[CHANGELOG.md](./CHANGELOG.md)** - Historial de cambios

---

## 🛠️ Desarrollo

### Estructura del Proyecto

```
assetflow-3.0/
├── backend/                 # Backend Node.js + Express
│   ├── src/
│   │   ├── controllers/    # Controladores
│   │   ├── models/         # Modelos Mongoose
│   │   ├── routes/         # Rutas Express
│   │   ├── middleware/     # Middlewares
│   │   ├── services/       # Lógica de negocio
│   │   ├── utils/          # Utilidades
│   │   └── server.js       # Entry point
│   ├── Dockerfile
│   └── package.json
├── frontend/               # Frontend React + TypeScript
│   ├── src/
│   │   ├── components/    # Componentes reutilizables
│   │   ├── pages/         # Páginas/Vistas
│   │   ├── contexts/      # Context API
│   │   ├── hooks/         # Custom hooks
│   │   ├── services/      # Servicios API
│   │   └── config/        # Configuración
│   ├── Dockerfile
│   └── package.json
├── .credentials/          # Credenciales (NO commitear)
├── .logs/                 # Logs del sistema
├── docs/                  # Documentación adicional
├── scripts/               # Scripts de utilidad
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

### Scripts Disponibles

**Backend:**
```bash
npm run dev      # Desarrollo con nodemon
npm start        # Producción
npm test         # Ejecutar tests
```

**Frontend:**
```bash
npm run dev      # Desarrollo
npm run build    # Build para producción
npm run preview  # Preview del build
npm test         # Ejecutar tests
```

### Flujo de Trabajo con Git

```bash
# 1. Crear feature branch
git checkout -b feature/nombre-feature

# 2. Hacer cambios y commits
git add .
git commit -m "feat: descripción del cambio"

# 3. Push a GitHub
git push origin feature/nombre-feature

# 4. Crear Pull Request en GitHub

# 5. Después de review y merge
git checkout main
git pull origin main
```

### Convenciones de Commits

- `feat:` Nueva funcionalidad
- `fix:` Corrección de bug
- `docs:` Cambios en documentación
- `style:` Formato, sin cambios de código
- `refactor:` Refactorización de código
- `test:` Añadir o modificar tests
- `chore:` Tareas de mantenimiento

---

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test
npm run test:coverage

# Frontend tests
cd frontend
npm test
npm run test:coverage

# E2E tests (opcional)
npm run test:e2e
```

---

## 🚀 Deployment

### Servidor de Producción

- **Host:** 167.235.58.24
- **OS:** Ubuntu 24.04
- **Dominio:** assetflow.oversunenergy.com
- **SSL:** Configurado con Let's Encrypt

### Deploy Automático

```bash
# En el servidor
cd /var/www/assetflow
git pull origin main
docker-compose down
docker-compose up -d --build
```

### Verificar Deployment

```bash
# Health check backend
curl https://assetflow.oversunenergy.com/api/health

# Ver logs
docker logs assetflow-backend -f
docker logs assetflow-frontend -f
docker logs assetflow-mongodb -f
```

---

## 📊 Monitoreo

### Logs

```bash
# Ver logs en tiempo real
tail -f .logs/session-$(date +%Y-%m-%d).log

# Ver logs de Docker
docker logs assetflow-backend -f
```

### Métricas

- Tiempo de respuesta API: < 300ms
- Disponibilidad: > 99.5%
- Rate de errores: < 1%

---

## 🔄 Backups

Backups automáticos diarios a las 02:00 AM.

```bash
# Backup manual
bash scripts/backup.sh

# Restaurar backup
bash scripts/restore.sh YYYY-MM-DD
```

**Ubicación:** `/backup/assetflow/`
**Retención:** 30 días

---

## 👥 Equipo

- **Product Owner:** ppelaez@oversunenergy.com
- **Tech Lead:** ppelaez@oversunenergy.com
- **Organización:** Oversun Energy

---

## 📝 Licencia

Proprietary - © 2025 Oversun Energy. Todos los derechos reservados.

---

## 🆘 Soporte

Para preguntas o problemas:
- Email: ppelaez@oversunenergy.com
- Ver: [DEVELOPMENT.md](./DEVELOPMENT.md) para troubleshooting

---

## 🗺️ Roadmap

Ver [TODO.md](./TODO.md) para el plan de desarrollo completo.

**Fase Actual:** Setup y documentación inicial

**Próximos Hitos:**
- ✅ Documentación completa
- 🔄 Backend Core (2 semanas)
- 📋 Backend Módulos (4 semanas)
- 🎨 Frontend Core (2 semanas)
- 🖼️ Frontend Módulos (4 semanas)
- 🧪 Testing y Deploy (2 semanas)

**Fecha Estimada Release:** 15 semanas (~3.5 meses)

---

## 🙏 Agradecimientos

- Plantilla Facit para el diseño base del frontend
- Comunidad de MongoDB, React y Express.js
- Claude Code para asistencia en desarrollo

---

**AssetFlow 3.0** - Gestión de Activos Inteligente 📦✨
