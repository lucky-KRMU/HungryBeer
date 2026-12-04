import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import morgan from 'morgan';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import buyerRoutes from './routes/buyerRoutes.js';
import sellerRoutes from './routes/sellerRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';

dotenv.config({ path: new URL('./.env', import.meta.url).pathname });

const app = express();

app.use(express.json());
app.use(cors());

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

app.use((req, res, next) => {
  if (req.url.startsWith('/.netlify/functions/api')) {
    const suffix = req.url.slice('/.netlify/functions/api'.length);
    req.url = `/api${suffix || ''}`;
  }
  next();
});

app.get('/', (req, res) => {
  res.status(200).json({
    name: 'HungryBeer Backend API',
    status: 'online',
    timestamp: new Date().toISOString()
  });
});

app.use('/api', async (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    try {
      await connectDB();
    } catch (error) {
      return res.status(503).json({
        success: false,
        message: 'Database is currently connecting or unavailable',
        dbState: mongoose.connection.readyState
      });
    }
  }
  next();
});

app.use('/api/auth', authRoutes);
app.use('/api/buyer', buyerRoutes);
app.use('/api/seller', sellerRoutes);

app.use(errorHandler);

export default app;
