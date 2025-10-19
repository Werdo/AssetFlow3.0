const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const connectDB = require('./config/database');

// Crear aplicación Express
const app = express();

// Conectar a MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Importar rutas
const authRoutes = require('./routes/authRoutes');
const articleRoutes = require('./routes/articleRoutes');
const familyRoutes = require('./routes/familyRoutes');
const clientRoutes = require('./routes/clientRoutes');
const warehouseRoutes = require('./routes/warehouseRoutes');
const locationRoutes = require('./routes/locationRoutes');
const stockRoutes = require('./routes/stockRoutes');
const lotRoutes = require('./routes/lotRoutes');
const deliveryNoteRoutes = require('./routes/deliveryNoteRoutes');
const depositRoutes = require('./routes/depositRoutes');
const invoiceRoutes = require('./routes/invoiceRoutes');

// Rutas básicas
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'AssetFlow 3.0 API',
    version: '3.0.0',
    timestamp: new Date().toISOString()
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'AssetFlow API is running',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString()
  });
});

// Rutas de API
app.use('/api/auth', authRoutes);
app.use('/api/articles', articleRoutes);
app.use('/api/families', familyRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/warehouses', warehouseRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/stock', stockRoutes);
app.use('/api/lots', lotRoutes);
app.use('/api/delivery-notes', deliveryNoteRoutes);
app.use('/api/deposits', depositRoutes);
app.use('/api/invoices', invoiceRoutes);

// Manejador de errores 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.originalUrl
  });
});

// Manejador de errores global
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// Iniciar servidor
const PORT = process.env.BACKEND_PORT || 5000;

app.listen(PORT, () => {
  console.log('');
  console.log('========================================');
  console.log('   AssetFlow 3.0 - Backend API Server');
  console.log('========================================');
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🌐 URL: http://localhost:${PORT}`);
  console.log(`🏥 Health check: http://localhost:${PORT}/api/health`);
  console.log('========================================');
  console.log('');
});

module.exports = app;
