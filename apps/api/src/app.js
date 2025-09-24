// apps/api/src/app.js
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import mongoSanitize from 'express-mongo-sanitize';
import rateLimit from 'express-rate-limit';
import { v4 as uuidv4 } from 'uuid';

// Routes imports
import User from './models/User.js';
import authRoutes from './routes/auth.js';
import searchRoutes from './routes/search.js';
import hotelRoutes from './routes/hotels.js';
import carRoutes from './routes/cars.js';
import flightRoutes from './routes/flights.js';
import packageRoutes from './routes/packages.js';
import reservationRoutes from './routes/reservations.js';
import paymentRoutes from './routes/payments.js';
import favoriteRoutes from './routes/favorites.js';
import complaintRoutes from './routes/complaints.js';
import adminRoutes from './routes/admin.js';
import supplierRoutes from './routes/supplier.js';
import inventoryRoutes from './routes/inventory.js';

// Middleware imports
import errorHandler from './middleware/errorHandler.js';
import { logAction } from './services/AuditService.js';

const app = express();

// Security middleware
app.use(helmet({
  crossOriginEmbedderPolicy: false
}));

app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174'],
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Authorization', 'Content-Type', 'Idempotency-Key']
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 900000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX) || 100,
  message: {
    message: 'Too many requests from this IP, please try again later',
    code: 'RATE_LIMIT_EXCEEDED'
  }
});
app.use(limiter);

// Auth rate limiting (stricter)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 9000,
  skipSuccessfulRequests: true,
  message: {
    message: 'Too many authentication attempts, please try again later',
    code: 'AUTH_RATE_LIMIT_EXCEEDED'
  }
});

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Sanitize data
app.use(mongoSanitize());

// Request ID middleware
app.use((req, res, next) => {
  req.id = uuidv4();
  res.set('X-Request-Id', req.id);
  next();
});

// Logging
app.use(morgan(':method :url :status :response-time ms - :req[x-request-id]'));

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Routes
app.use('/auth', authLimiter, authRoutes);
app.use('/search', searchRoutes);
app.use('/hotels', hotelRoutes);
app.use('/cars', carRoutes);
app.use('/flights', flightRoutes);
app.use('/packages', packageRoutes);
app.use('/reservations', reservationRoutes);
app.use('/payments', paymentRoutes);
app.use('/favorites', favoriteRoutes);
app.use('/complaints', complaintRoutes);
app.use('/admin', adminRoutes);
app.use('/supplier', supplierRoutes);
app.use('/inventory', inventoryRoutes);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    message: 'Route not found',
    code: 'NOT_FOUND'
  });
});

// Error handler
app.use(errorHandler);

export default app;