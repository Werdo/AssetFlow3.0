# AssetFlow 3.0

Asset Management System for Postal Offices - Full Stack Application

## Overview

AssetFlow 3.0 is a comprehensive asset management system designed specifically for postal offices. It provides complete inventory tracking, client management, warehouse operations, invoicing, and financial management in a modern, full-stack web application.

## Tech Stack

### Backend
- **Node.js 18** with Express.js 4.18.2
- **MongoDB 6.0** with Mongoose 8.0.3
- **JWT Authentication** with bcrypt password hashing
- **Express Validator** for input validation
- **Docker** with multi-stage builds

### Frontend
- **React 18.2.0** with TypeScript 5.2.2
- **Vite 5.0.8** as build tool
- **Bootstrap 5.3.2** for responsive UI
- **React Router DOM 6.20.1** for routing
- **React Query 3.39.3** for data fetching
- **Zustand 4.4.7** for state management
- **Formik 2.4.5 + Yup 1.3.3** for forms
- **Axios 1.6.2** for API calls
- **Chart.js + Recharts** for data visualization

## Features

### Core Modules
1. **Articles** - Complete product/article catalog with families
2. **Families** - Hierarchical organization of articles
3. **Clients** - Customer database with credit management
4. **Warehouses** - Multi-warehouse support
5. **Locations** - Storage location management within warehouses
6. **Stock** - Real-time inventory tracking with movements
7. **Lots** - Batch tracking with FIFO/FEFO support
8. **Delivery Notes** - Inbound/outbound operations
9. **Deposits** - Payment deposit tracking
10. **Invoices** - Complete invoicing with payment tracking
11. **Users** - Role-based user management (Admin only)
12. **Settings** - System configuration (Admin only)

### Key Features
- JWT-based authentication with role-based access control (admin, manager, user)
- Real-time inventory tracking with stock movements
- FIFO/FEFO lot tracking with expiration management
- Multi-warehouse support with inter-warehouse transfers
- Complete invoicing system with payment tracking and overdue detection
- Delivery note workflow (pending → approved → processed)
- Soft deletes and audit trails (createdBy, updatedBy)
- Responsive design with Bootstrap
- Docker deployment ready

## Getting Started

### Docker Deployment (Recommended)

```bash
# Clone the repository
git clone https://github.com/Werdo/AssetFlow3.0.git
cd AssetFlow3.0

# Create environment files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# Edit the .env files with your configuration

# Build and start all services
docker compose up -d

# View logs
docker compose logs -f
```

Services will be available at:
- Frontend: http://localhost
- Backend API: http://localhost:5000
- MongoDB: localhost:27017

### Local Development

#### Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB connection string
npm run dev
```

#### Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
# Edit .env with your API URL
npm run dev
```

## Environment Variables

### Backend (.env)
```
PORT=5000
MONGODB_URI=mongodb://admin:password@mongodb:27017/assetflow?authSource=admin
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d
NODE_ENV=development
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:5000/api
```

## API Documentation

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `GET /api/auth/users` - Get all users (Admin only)

### Resources
All resource endpoints follow RESTful conventions with pagination, search, and filtering support.

## Development Status

### Completed
- ✅ Backend API (Express + MongoDB)
- ✅ Authentication system (JWT)
- ✅ 12 Database models with relationships
- ✅ All backend controllers and routes
- ✅ Docker configuration
- ✅ Frontend core (React + TypeScript)
- ✅ Authentication pages (Login/Register)
- ✅ Protected routing
- ✅ Dashboard layout

### In Progress
- 🔄 Frontend CRUD modules for all resources
- 🔄 Charts and data visualization
- 🔄 Advanced filtering and search

## License

Proprietary - All rights reserved

---

Built with ❤️ for Postal Office Asset Management
