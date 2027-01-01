import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';

import { env } from './config/env.js';

import auth from './routes/auth.js';
import shop from './routes/shop.js';

import { errors } from './middleware/index.js';

// Initialize Express application.
const app = express();

// Security and Middleware Configuration.
app.use(
  helmet({ crossOriginOpenerPolicy: false }),
  cors({ origin: env.CLIENT_URL }),
  express.json({ limit: '50kb' })
);

// API Routes.
app.use(
  '/api/auth',
  rateLimit({
    windowMs: 15 * 60000,
    limit: 100
  }),
  auth
);

app.use('/api', shop);

// Global Error Handling.
app.use(errors);

// Connect to MongoDB.
await mongoose.connect(env.MONGO_URI);

// Start Server.
app.listen(env.PORT || 5000, () => {
  console.log('API ready');
});