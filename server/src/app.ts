import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { serveClient } from './config/client.js';
import { ENV } from './config/env.js';
import { isDBConnected } from './config/connectDB.js';
import authRoutes from './routes/authRoutes.js';
import organizationRoutes from './routes/organizationRoutes.js';
import invitationRoutes from './routes/invitationRoutes.js';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js';
import { apiLimiter } from './middlewares/rateLimiters.js';

const app = express();

app.set('trust proxy', ENV.TRUST_PROXY);
app.use(helmet());
app.use(cors({ origin: ENV.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());
app.use('/api', apiLimiter);

app.get('/api/health', (req, res) => {
  const dbUp = isDBConnected();
  const code = dbUp ? 200 : 503;

  res.status(code).json({
    code,
    message: dbUp ? 'success' : 'database unavailable',
    data: { db: dbUp ? 'up' : 'down' },
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/orgs', organizationRoutes);
app.use('/api/invitations', invitationRoutes);

app.use('/api', notFoundHandler);

if (ENV.NODE_ENV === 'production') {
  serveClient(app);
}

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
