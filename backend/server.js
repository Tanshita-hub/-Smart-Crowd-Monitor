import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';
import locationRoutes from './routes/locationRoutes.js';
import recordRoutes from './routes/recordRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import liveRoutes from './routes/liveRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorMiddleware.js';
import { getAlerts } from './services/crowdService.js';

dotenv.config();

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      connectSrc: ["'self'", 'https://*.tile.openstreetmap.org', 'https://nominatim.openstreetmap.org', 'https://firestore.googleapis.com'],
      imgSrc: ["'self'", 'data:', 'https://*.tile.openstreetmap.org'],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com'],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      frameAncestors: ["'none'"]
    }
  }
}));
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Smart Crowd API is running' });
});

app.get('/api/alerts', async (req, res, next) => {
  try {
    const alerts = await getAlerts();
    res.json(alerts);
  } catch (error) {
    next(error);
  }
});

app.use('/api/locations', locationRoutes);
app.use('/api/records', recordRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api', liveRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Backend listening on port ${PORT}`);
});
