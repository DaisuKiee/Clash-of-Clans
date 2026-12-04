import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import config from './config/env.js';
import connectDB from './config/database.js';
import errorHandler from './middleware/errorHandler.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import logger from './utils/logger.js';

// Initialize Express app
const app = express();

// Trust the first proxy hop (Railway/Vercel/Render all sit behind one). Without
// this, Express can't read the real client IP from X-Forwarded-For and
// express-rate-limit throws ERR_ERL_UNEXPECTED_X_FORWARDED_FOR on every request.
app.set('trust proxy', 1);

// Connect to MongoDB
connectDB();

// Middleware
app.use(helmet()); // Security headers

// CORS: restrict to configured origins in production; allow all when none configured (dev).
if (config.corsOrigins.length > 0) {
  app.use(
    cors({
      origin: (origin, callback) => {
        // Allow non-browser clients (no Origin header) and whitelisted origins.
        if (!origin || config.corsOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error('Not allowed by CORS'));
      },
      credentials: true,
    })
  );
} else {
  app.use(cors());
  if (config.nodeEnv === 'production') {
    logger.warn('CORS_ORIGINS is not set — allowing all origins in production. Set CORS_ORIGINS to lock this down.');
  }
}
app.use(express.json()); // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// Logging
if (config.nodeEnv === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Apply rate limiting to all API routes
app.use('/api/', apiLimiter);

// Health check route
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.get('/api', (req, res) => {
  res.json({
    success: true,
    message: 'COC Clan Network API',
    version: '1.0.0',
  });
});

// Import routes
import organizationRoutes from './routes/organizationRoutes.js';
import clanRoutes from './routes/clanRoutes.js';
import playerRoutes from './routes/playerRoutes.js';
import authRoutes from './routes/authRoutes.js';
import announcementRoutes from './routes/announcementRoutes.js';
import syncRoutes from './routes/syncRoutes.js';
import gameRoutes from './routes/gameRoutes.js';
import giveawayRoutes from './routes/giveawayRoutes.js';

// Import sync service
import syncService from './services/syncService.js';

// Use routes
app.use('/api/organizations', organizationRoutes);
app.use('/api/clans', clanRoutes);
app.use('/api/players', playerRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/sync', syncRoutes);
app.use('/api/game', gameRoutes);
app.use('/api/giveaways', giveawayRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
  });
});

// Error handler (must be last)
app.use(errorHandler);

// Start server
const PORT = config.port;
const server = app.listen(PORT, () => {
  logger.info(`Server running in ${config.nodeEnv} mode on port ${PORT}`);
  
  // Initialize sync service
  if (config.nodeEnv !== 'test') {
    syncService.initialize();
    logger.info('Background synchronization service started');
  }
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  logger.error('Unhandled Promise Rejection:', err);
  syncService.stopAll();
  server.close(() => process.exit(1));
});

// Handle graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM signal received: closing HTTP server');
  syncService.stopAll();
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  logger.info('SIGINT signal received: closing HTTP server');
  syncService.stopAll();
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
});

export default app;
