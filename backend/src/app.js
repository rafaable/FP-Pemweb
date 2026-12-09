import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

import authRoutes from './routes/auth.js';
import publicRoutes from './routes/public.js';
import layananRoutes from './routes/layanan.js';
import pelangganRoutes from './routes/pelanggan.js';
import ordersRoutes from './routes/orders.js';
import dashboardRoutes from './routes/dashboard.js';
import rekapRoutes from './routes/rekap.js';
import pengaturanRoutes from './routes/pengaturan.js';

const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_URL
      ? [process.env.FRONTEND_URL, 'http://localhost:5173', 'http://127.0.0.1:5173']
      : true,
    credentials: true,
  })
);
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'BUIH Laundry API', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/layanan', layananRoutes);
app.use('/api/pelanggan', pelangganRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/rekap', rekapRoutes);
app.use('/api/pengaturan', pengaturanRoutes);

app.use((req, res) => {
  res.status(404).json({ message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan.` });
});

app.use((err, _req, res, _next) => {
  console.error('[API Error]', err);
  if (err?.name === 'PrismaClientInitializationError' || err?.code === 'P1001') {
    return res.status(503).json({
      message:
        'Database PostgreSQL belum terhubung. Periksa DATABASE_URL di backend/.env dan pastikan server PostgreSQL berjalan.',
    });
  }
  const status = err.statusCode || 500;
  return res.status(status).json({
    message: err.message || 'Terjadi kesalahan pada server.',
  });
});

export default app;
