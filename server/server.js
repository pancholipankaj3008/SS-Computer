
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

import connectDB from './config/db.js';
import { notFound, errorHandler } from './middleware/error.js';
import { uploadsDir } from './middleware/upload.js';

import authRoutes from './routes/auth.js';
import categoryRoutes from './routes/categories.js';
import settingsRoutes from './routes/settings.js';
import adminRoutes from './routes/admin.js';
import {
  publicRouter as productPublic,
  adminRouter as productAdmin
} from './routes/products.js';
import {
  publicRouter as inquiryPublic,
  adminRouter as inquiryAdmin
} from './routes/inquiries.js';

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Allowed frontend origins
const configuredOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean);
const vercelOrigins = ['VERCEL_URL', 'VERCEL_BRANCH_URL', 'VERCEL_PROJECT_PRODUCTION_URL']
  .map((key) => process.env[key])
  .filter(Boolean)
  .map((host) => `https://${host}`);
const allowedOrigins = [...new Set([...configuredOrigins, ...vercelOrigins])];

const corsOptions = {
  origin: (origin, callback) => {
    // Allow server-to-server requests and configured frontend origins
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
  optionsSuccessStatus: 204
};

// Security middleware
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}));

// CORS must run before API routes
app.use(cors(corsOptions));
app.options(/.*/, cors(corsOptions));

app.use(express.json({ limit: '1mb' }));

if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// Static uploads
app.use('/uploads', express.static(uploadsDir, {
  maxAge: '30d'
}));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/products', productPublic);
app.use('/api/inquiries', inquiryPublic);
app.use('/api/admin', adminRoutes);
app.use('/api/admin/products', productAdmin);
app.use('/api/admin/inquiries', inquiryAdmin);

// Serve React frontend if client build exists
const dist = path.join(__dirname, '..', 'client', 'dist');

if (fs.existsSync(dist)) {
  app.use(express.static(dist));

  app.get(/^\/(?!api|uploads).*/, (req, res) => {
    res.sendFile(path.join(dist, 'index.html'));
  });
}

// Error handlers
app.use(notFound);
app.use(errorHandler);

export default app;

// Start the local server only when this file is run directly.
const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  for (const key of ['MONGO_URI', 'JWT_SECRET']) {
    if (!process.env[key]) {
      console.error(`Missing ${key} in server/.env`);
      process.exit(1);
    }
  }

  const port = process.env.PORT || 5000;
  connectDB()
    .then(() => {
      app.listen(port, () => {
        console.log(`API running on port ${port}`);
        console.log('Allowed frontend origins:', allowedOrigins);
      });
    })
    .catch((error) => {
      console.error('MongoDB connection failed:', error.message);
      process.exit(1);
    });
}
