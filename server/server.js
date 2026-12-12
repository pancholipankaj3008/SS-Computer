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
import { publicRouter as productPublic, adminRouter as productAdmin } from './routes/products.js';
import { publicRouter as inquiryPublic, adminRouter as inquiryAdmin } from './routes/inquiries.js';

for (const key of ['MONGO_URI', 'JWT_SECRET']) {
  if (!process.env[key]) {
    console.error(`Missing ${key} in server/.env - copy .env.example to .env first`);
    process.exit(1);
  }
}

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',') : true }));
app.use(express.json({ limit: '1mb' }));
if (process.env.NODE_ENV !== 'production') app.use(morgan('dev'));

app.use('/uploads', express.static(uploadsDir, { maxAge: '30d' }));

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/products', productPublic);
app.use('/api/inquiries', inquiryPublic);
app.use('/api/admin', adminRoutes);
app.use('/api/admin/products', productAdmin);
app.use('/api/admin/inquiries', inquiryAdmin);

// In production, serve the built React app from the same server
const dist = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^\/(?!api|uploads).*/, (req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.use(notFound);
app.use(errorHandler);

const port = process.env.PORT || 5000;
connectDB()
  .then(() => app.listen(port, () => console.log(`API running on http://localhost:${port}`)))
  .catch((e) => {
    console.error('MongoDB connection failed:', e.message);
    process.exit(1);
  });
