import 'dotenv/config';
import http from 'node:http';
import mongoose from 'mongoose';
import { Server } from 'socket.io';
import app from './app.js';
import { connectDatabase } from './config/db.js';

const port = Number(process.env.PORT || 5000);

if (process.env.NODE_ENV === 'production' && !process.env.JWT_ACCESS_SECRET) {
  console.warn('⚠️ WARNING: JWT_ACCESS_SECRET is not set in environment variables! Using fallback secret.');
}

await connectDatabase();

const server = http.createServer(app);

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map(x => x.trim().replace(/\/$/, ''))
  .filter(Boolean);

const io = new Server(server, {
  cors: {
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const cleanOrigin = origin.replace(/\/$/, '');
      if (
        process.env.NODE_ENV !== 'production' ||
        allowedOrigins.includes(cleanOrigin) ||
        cleanOrigin.endsWith('.vercel.app')
      ) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true
  }
});

io.use(async (socket, next) => {
  try {
    const cookie = socket.handshake.headers.cookie || '';
    const cookieToken = cookie.split(';').map(v => v.trim()).find(v => v.startsWith('accessToken='))?.slice('accessToken='.length);
    const token = socket.handshake.auth?.token || decodeURIComponent(cookieToken || '');
    if (!token) return next(new Error('Authentication required'));
    const jwt = (await import('jsonwebtoken')).default;
    const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET || 'ember_oak_production_fallback_secret_key_2025');
    socket.userId = payload.sub;
    next();
  } catch {
    next(new Error('Invalid session'));
  }
});

io.on('connection', socket => {
  socket.join(`user:${socket.userId}`);
});

app.set('io', io);

server.listen(port, '0.0.0.0', () => console.log(`Ember & Oak API listening on port ${port}`));

const shutdown = async () => {
  server.close();
  await mongoose.disconnect();
  process.exit(0);
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
