import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import authRoutes from './routes/auth.js';
import catalogRoutes from './routes/catalog.js';
import orderRoutes from './routes/orders.js';
import adminRoutes from './routes/admin.js';
import paymentRoutes from './routes/payments.js';
import reviewRoutes from './routes/reviews.js';

const app = express();
app.disable('x-powered-by');
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

const origins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map(x => x.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.use(cors({
  origin: (origin, cb) => {
    if (!origin) return cb(null, true);
    const cleanOrigin = origin.replace(/\/$/, '');
    if (
      process.env.NODE_ENV !== 'production' ||
      origins.includes(cleanOrigin) ||
      cleanOrigin.endsWith('.vercel.app')
    ) {
      return cb(null, true);
    }
    return cb(null, false);
  },
  credentials: true
}));

app.use(express.json({ limit: '1mb', verify: (req, _res, buf) => { req.rawBody = Buffer.from(buf); } }));
app.use(cookieParser());
if (process.env.NODE_ENV !== 'test') app.use(morgan('tiny'));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many attempts. Please try again in a little while.' }
});

app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'ember-oak-api' }));
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api', catalogRoutes);
app.use('/api', reviewRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/payments', paymentRoutes);

app.use((req, res) => res.status(404).json({ message: 'We couldn’t find that endpoint.' }));
app.use((err, _req, res, _next) => {
  console.error(err?.message || err);
  if (err?.name === 'ValidationError') return res.status(400).json({ message: err.message });
  if (err?.code === 11000) return res.status(409).json({ message: 'That record already exists.' });
  if (err?.name === 'CastError') return res.status(400).json({ message: 'Invalid identifier.' });
  const status = Number(err.status) || 500;
  res.status(status).json({ message: err.message || 'Something went wrong. Please try again.' });
});

export default app;
