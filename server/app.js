import express from 'express';
import cors from 'cors';
import incidentRoutes from './routes/incidentRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import errorMiddleware from './middleware/errorMiddleware.js';
import notFoundMiddleware from './middleware/notFoundMiddleware.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL?.split(',').map(value => value.trim()) || true }));
app.use(express.json({ limit: '1mb' }));
app.get('/api/health', (req, res) => res.json({ success: true, message: 'CloudOps Desk API is healthy' }));
app.use('/api/incidents', incidentRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use(notFoundMiddleware);
app.use(errorMiddleware);
export default app;
