# 🚀 QUICKSTART - AssetFlow 3.0

Guía rápida para poner en marcha AssetFlow 3.0 en menos de 30 minutos.

---

## ⚡ Requisitos Previos

- Git instalado
- Node.js 18+ instalado
- Docker y Docker Compose instalados
- Acceso SSH al servidor: `167.235.58.24`
- Clave SSH proporcionada: `id_rsa`

---

## 📋 Paso 1: Crear Repositorio en GitHub

```bash
# Crear repositorio nuevo en GitHub
# Nombre: assetflow-3.0
# Descripción: Sistema de Gestión de Activos para Oficinas Postales
# Visibilidad: Private (recomendado)

# Obtener URL del repositorio:
# https://github.com/werdo/assetflow-3.0.git
```

---

## 📥 Paso 2: Clonar y Setup Inicial

```bash
# Clonar el repositorio
git clone https://github.com/werdo/assetflow-3.0.git
cd assetflow-3.0

# Crear estructura de carpetas
mkdir -p backend frontend .credentials/ssh .logs docs scripts

# Copiar archivos de documentación
# (Copiar todos los archivos .md generados por Claude)
```

---

## 🔐 Paso 3: Configurar Credenciales

```bash
# Copiar clave SSH al proyecto
cp /path/to/id_rsa .credentials/ssh/id_rsa
chmod 600 .credentials/ssh/id_rsa

# Crear archivo .env
cp .env.example .env

# Editar .env con valores reales
nano .env
# O usar .env.production proporcionado
```

**Variables críticas a configurar:**
- `JWT_SECRET`: Generar con `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
- `MONGODB_URI`: Verificar credenciales de MongoDB
- `VITE_API_URL`: `https://assetflow.oversunenergy.com/api` (producción)
- `SMTP_USER` y `SMTP_PASSWORD`: Credenciales de email

---

## 🏗️ Paso 4: Setup Backend

```bash
cd backend

# Inicializar proyecto Node.js
npm init -y

# Instalar dependencias
npm install express@4.18.2 mongoose@8.0.3 jsonwebtoken@9.0.2 bcryptjs@2.4.3 cors@2.8.5 dotenv@16.3.1 express-validator@7.0.1 morgan@1.10.0

# Crear estructura de carpetas
mkdir -p src/controllers src/models src/routes src/middleware src/services src/utils src/config

# Crear server.js básico
cat > src/server.js << 'EOF'
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Conexión a MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ MongoDB conectado'))
  .catch(err => console.error('❌ Error MongoDB:', err));

// Ruta de prueba
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'AssetFlow API is running' });
});

// Iniciar servidor
const PORT = process.env.BACKEND_PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Backend corriendo en puerto ${PORT}`);
});
EOF

# Probar backend
node src/server.js
```

**Verificar**: Abrir `http://localhost:5000/api/health` debe devolver JSON success.

---

## 🎨 Paso 5: Setup Frontend

```bash
cd ../frontend

# Inicializar proyecto con Vite
npm create vite@latest . -- --template react-ts

# Instalar dependencias principales
npm install react-router-dom@6.20.0 axios@1.6.2 bootstrap@5.3.2 react-bootstrap@2.9.1

# Copiar plantilla Facit
# (Copiar archivos de facit-vite/ a frontend/)

# Crear estructura de carpetas
mkdir -p src/components src/pages src/contexts src/hooks src/services src/utils src/config src/assets

# Crear configuración de API
cat > src/config/api.ts << 'EOF'
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const getApiUrl = (path: string) => {
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  return `${API_BASE_URL}/${cleanPath}`;
};

export default { API_BASE_URL, getApiUrl };
EOF

# Probar frontend
npm run dev
```

**Verificar**: Abrir `http://localhost:3000` debe mostrar la aplicación React.

---

## 🐳 Paso 6: Dockerizar (Opcional para desarrollo, obligatorio para producción)

```bash
# Backend Dockerfile
cd backend
cat > Dockerfile << 'EOF'
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["node", "src/server.js"]
EOF

# Frontend Dockerfile
cd ../frontend
cat > Dockerfile << 'EOF'
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
EOF

# Docker Compose en raíz del proyecto
cd ..
cat > docker-compose.yml << 'EOF'
version: '3.8'

services:
  mongodb:
    image: mongo:6.0
    container_name: assetflow-mongodb
    restart: always
    environment:
      MONGO_INITDB_ROOT_USERNAME: ${MONGO_ROOT_USERNAME}
      MONGO_INITDB_ROOT_PASSWORD: ${MONGO_ROOT_PASSWORD}
      MONGO_INITDB_DATABASE: assetflow
    ports:
      - "27017:27017"
    volumes:
      - ./mongodb/data:/data/db
    networks:
      - assetflow-network

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: assetflow-backend
    restart: always
    ports:
      - "${BACKEND_PORT}:5000"
    environment:
      - NODE_ENV=production
      - MONGODB_URI=${MONGODB_URI}
      - JWT_SECRET=${JWT_SECRET}
      - JWT_EXPIRE=${JWT_EXPIRE}
    depends_on:
      - mongodb
    networks:
      - assetflow-network

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
      args:
        - VITE_API_URL=${VITE_API_URL}
    container_name: assetflow-frontend
    restart: always
    ports:
      - "${FRONTEND_PORT}:80"
    depends_on:
      - backend
    networks:
      - assetflow-network

networks:
  assetflow-network:
    driver: bridge
EOF

# Build y ejecutar
docker-compose up -d --build
```

---

## 🌐 Paso 7: Deploy en Servidor de Producción

```bash
# Conectar al servidor
ssh -i .credentials/ssh/id_rsa Admin@167.235.58.24

# Clonar repositorio en servidor
cd /var/www
git clone https://github.com/werdo/assetflow-3.0.git assetflow
cd assetflow

# Copiar archivo .env (desde local)
# Desde tu máquina local:
scp -i .credentials/ssh/id_rsa .env.production Admin@167.235.58.24:/var/www/assetflow/.env

# De vuelta en el servidor
# Instalar Docker si no está instalado
sudo apt update
sudo apt install -y docker.io docker-compose

# Build y ejecutar
sudo docker-compose up -d --build

# Verificar contenedores
sudo docker-compose ps
```

---

## 🔒 Paso 8: Configurar SSL y Nginx

```bash
# En el servidor
sudo apt install -y nginx certbot python3-certbot-nginx

# Configurar Nginx
sudo nano /etc/nginx/sites-available/assetflow

# Pegar configuración:
server {
    listen 80;
    server_name assetflow.oversunenergy.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
    }
}

# Activar sitio
sudo ln -s /etc/nginx/sites-available/assetflow /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

# Obtener certificado SSL
sudo certbot --nginx -d assetflow.oversunenergy.com
```

---

## 👤 Paso 9: Crear Usuario Admin Inicial

```bash
# Opción 1: Mediante script de seed (crear después)
node scripts/seed-admin.js

# Opción 2: Mediante MongoDB directamente
docker exec -it assetflow-mongodb mongosh

use assetflow

db.users.insertOne({
  name: "ppelaez",
  email: "ppelaez@oversunenergy.com",
  password: "$2a$10$...", // Hash del password bb474edf
  role: "admin",
  active: true,
  createdAt: new Date(),
  updatedAt: new Date()
})
```

---

## ✅ Paso 10: Verificación Final

### Backend
```bash
curl https://assetflow.oversunenergy.com/api/health
# Debe devolver: {"success":true,"message":"AssetFlow API is running"}
```

### Frontend
```bash
# Abrir navegador
https://assetflow.oversunenergy.com
# Debe cargar la aplicación
```

### Login
1. Ir a `https://assetflow.oversunenergy.com/login`
2. Email: `ppelaez@oversunenergy.com`
3. Password: `bb474edf`
4. Debe entrar al dashboard

---

## 🔧 Troubleshooting Rápido

### Backend no conecta a MongoDB
```bash
# Verificar MongoDB corriendo
docker logs assetflow-mongodb

# Verificar credenciales en .env
cat .env | grep MONGO
```

### Frontend no carga
```bash
# Verificar contenedor corriendo
docker ps | grep assetflow-frontend

# Ver logs
docker logs assetflow-frontend
```

### Error 502 Bad Gateway
```bash
# Verificar Nginx
sudo nginx -t
sudo systemctl status nginx

# Verificar proxy_pass apunta a puertos correctos
```

### Cannot login
```bash
# Verificar usuario existe en MongoDB
docker exec -it assetflow-mongodb mongosh
use assetflow
db.users.find()
```

---

## 📚 Siguientes Pasos

Una vez que el sistema básico está corriendo:

1. **Leer**: `DEVELOPMENT.md` para comenzar a desarrollar
2. **Revisar**: `TODO.md` para ver tareas pendientes
3. **Implementar**: Módulos según prioridad en TODO.md
4. **Configurar**: Backups automáticos según `SECURITY.md`
5. **Probar**: Endpoints según `API.md`

---

## 🆘 Ayuda

- **Documentación completa**: Ver `PROJECT.md`
- **API Reference**: Ver `API.md`
- **Guía de desarrollo**: Ver `DEVELOPMENT.md`
- **Problemas comunes**: Ver `DEPLOYMENT.md` sección Troubleshooting

---

**¡Listo! AssetFlow 3.0 está corriendo. 🎉**

Tiempo total estimado: 20-30 minutos
