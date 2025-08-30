import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { connectDB } from './config/db.js';
import menuRoutes from './routes/menu.routes.js';
import orderRoutes from './routes/order.routes.js';
import authRoutes from './routes/auth.routes.js';
import adminRoutes from './routes/admin.routes.js';
import whatsappRoutes from './routes/whatsapp.routes.js';
import categoryRoutes from './routes/category.routes.js';

const app = express();

// Connect to database
connectDB();

// Security middleware
app.use(helmet());

// CORS
const corsOptions = {
    origin: function (origin, callback) {
        console.log('🌐 CORS check - Origin:', origin);

        // Allow requests with no origin (mobile apps, Postman, etc.)
        if (!origin) {
            console.log('✅ No origin - allowing request');
            return callback(null, true);
        }

        const allowedOrigins = [
            'http://localhost:5173',
            'http://127.0.0.1:5173',
            'http://localhost:3000',
            'http://localhost:8080',
            process.env.CLIENT_URL
        ].filter(Boolean);

        console.log(' Allowed origins:', allowedOrigins);
        console.log(' Request origin:', origin);

        if (allowedOrigins.includes(origin)) {
            console.log('✅ Origin allowed');
            callback(null, true);
        } else {
            // For development, allow all localhost origins
            if (origin && (origin.includes('localhost') || origin.includes('127.0.0.1'))) {
                console.log('✅ Localhost origin - allowing for development');
                callback(null, true);
            } else {
                console.log('❌ Origin not allowed:', origin);
                callback(new Error('Not allowed by CORS'));
            }
        }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: [
        'Content-Type',
        'Authorization',
        'X-Requested-With',
        'Accept',
        'Origin',
        'Cache-Control',
        'Pragma'
    ]
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting - ONLY for production
if (process.env.NODE_ENV === 'production') {
  const limiter = rateLimit({
    windowMs: process.env.RATE_LIMIT_WINDOW_MS || 900000, // 15 minutes
    max: process.env.RATE_LIMIT_MAX || 100,
    message: {
      error: { message: 'Too many requests, please try again later.' }
    },
    standardHeaders: true,
    legacyHeaders: false,
  });
  app.use(limiter);
  console.log('🔒 Rate limiting enabled for production');
} else {
  console.log('🚀 Rate limiting completely disabled for development');
}

// Routes
app.use('/api/menu', menuRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/whatsapp', whatsappRoutes);
app.use('/api/webhooks/whatsapp', whatsappRoutes);
app.use('/api/categories', categoryRoutes);


// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    rateLimiting: process.env.NODE_ENV === 'production' ? 'enabled' : 'disabled'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: { message: 'Route not found' } });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);

  // Handle validation errors
  if (err.name === 'ZodError') {
    return res.status(400).json({
      error: {
        message: 'Validation failed',
        details: err.errors
      }
    });
  }

  // Handle MongoDB cast errors
  if (err.name === 'CastError') {
    return res.status(400).json({
      error: { message: 'Invalid ID format' }
    });
  }

  const status = err.status || err.statusCode || 500;
  res.status(status).json({
    error: {
      message: err.message || 'Internal server error',
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    }
  });
});

const port = process.env.PORT || 8080;
app.listen(port, '0.0.0.0', () => {
  console.log(`API listening on :${port}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`Rate limiting: ${process.env.NODE_ENV === 'production' ? 'enabled' : 'disabled'}`);
});
