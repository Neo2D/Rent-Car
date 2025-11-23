require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
// const notificationScheduler = require('./services/notificationScheduler'); // Temporalmente desactivado
const rentaScheduler = require('./services/rentaScheduler');

const { router: authRoutes } = require('./routes/auth');
const tipoVehiculoRoutes = require('./routes/tipoVehiculo');
const marcaRoutes = require('./routes/marca');
const modeloRoutes = require('./routes/modelo');
const tipoCombustibleRoutes = require('./routes/tipoCombustible');
const vehiculoRoutes = require('./routes/vehiculo');
const clienteRoutes = require('./routes/cliente');
const empleadoRoutes = require('./routes/empleado');
const inspeccionRoutes = require('./routes/inspeccion');
const rentaRoutes = require('./routes/renta');
const reporteRoutes = require('./routes/reporte');
const notificationRoutes = require('./routes/notifications');
const userSettingsRoutes = require('./routes/user-settings');
const paymentRoutes = require('./routes/payment');

const errorHandler = require('./middleware/errorHandler');
const notFound = require('./middleware/notFound');

const app = express();

// Rate limiting - más permisivo para desarrollo
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutos
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 1000, // límite más alto para desarrollo
  message: {
    error: 'Demasiadas solicitudes desde esta IP, intenta de nuevo más tarde.'
  },
  standardHeaders: true,
  legacyHeaders: false,
  // Saltar rate limiting en desarrollo
  skip: (req) => {
    return process.env.NODE_ENV === 'development' && req.ip === '::1'
  }
});

// Middlewares globales
app.use(limiter);
app.use(helmet());
app.use(compression());
app.use(morgan('combined'));
app.use(cors({
  origin: [
    process.env.FRONTEND_URL || 'http://localhost:3000',
    'http://localhost:3001',
    'http://localhost:3002'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Rutas de la API
app.use('/api/auth', authRoutes);
app.use('/api/tipos-vehiculo', tipoVehiculoRoutes);
app.use('/api/marcas', marcaRoutes);
app.use('/api/modelos', modeloRoutes);
app.use('/api/tipos-combustible', tipoCombustibleRoutes);
app.use('/api/vehiculos', vehiculoRoutes);
app.use('/api/clientes', clienteRoutes);
app.use('/api/empleados', empleadoRoutes);
app.use('/api/inspecciones', inspeccionRoutes);
app.use('/api/rentas', rentaRoutes);
app.use('/api/reportes', reporteRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/user-settings', userSettingsRoutes);
app.use('/api/payments', paymentRoutes);

// Middleware de error 404
app.use(notFound);

// Middleware de manejo de errores
app.use(errorHandler);

// Iniciar el programador de notificaciones
// notificationScheduler.start(); // Temporalmente desactivado

// Iniciar el programador de activación de rentas
rentaScheduler.startRentaScheduler();

module.exports = app;