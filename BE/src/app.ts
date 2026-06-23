import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { errorHandler } from './middleware/errorHandler.middleware.ts';
import animalRoutes from './routes/animals.routes.ts';
import regionRoutes from './routes/regions.routes.ts';
import adminRoutes from './routes/admin.routes.ts';
import uploadRoutes from './routes/upload.routes.ts';

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL ?? '*' }));
app.use(express.json());

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/animals', animalRoutes);
app.use('/api/regions', regionRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/upload', uploadRoutes);

app.use(errorHandler);

export default app;