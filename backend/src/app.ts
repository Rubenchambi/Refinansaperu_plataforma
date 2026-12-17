import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.config';
import { errorHandler } from './shared/middlewares/error.middleware';
import authRoutes from './modules/auth/auth.routes';
import userRoutes from './modules/users/user.routes';
import scoreTelefonoRoutes from './modules/score-telefonos/score-telefono.routes';
import { recaudacionRoutes } from './modules/recaudacion/recaudacion.routes';
const app = express();

app.use(helmet());
app.use(
  cors({
    origin: env.FRONTEND_URL,
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'Refinansaperu Plataforma API', status: 'UP' });

});

// Rutas por dominio (Screaming Architecture)
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/score-telefonos', scoreTelefonoRoutes);
app.use('/api/recaudacion', recaudacionRoutes);
app.use(errorHandler);

export default app;