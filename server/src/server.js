
import express from 'express';
import session from 'express-session';
import MySQLStoreFactory from 'express-mysql-session';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

import db from './db.js';
import authRoutes from './routes/auth.js';
import adminRoutes from './routes/admin.js';
import publicRoutes from './routes/public.js';
import labRoutes from './routes/lab.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 5000);
const origin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

// Validate the session secret.
if (
  !process.env.SESSION_SECRET ||
  process.env.SESSION_SECRET.length < 32
) {
  console.error(
    'SESSION_SECRET must be set to a random value of at least 32 characters.'
  );
  process.exit(1);
}

// Security middleware.
app.disable('x-powered-by');

app.set(
  'trust proxy',
  process.env.NODE_ENV === 'production' ? 1 : false
);

app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: 'cross-origin'
    }
  })
);

app.use(
  cors({
    origin,
    credentials: true
  })
);

app.use(express.json({ limit: '20kb' }));

app.use(
  rateLimit({
    windowMs: 60 * 1000,
    limit: 120,
    standardHeaders: 'draft-7',
    legacyHeaders: false
  })
);

// Configure MySQL-backed sessions.
const MySQLStore = MySQLStoreFactory(session);

const store = new MySQLStore({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'techcorp',
  clearExpired: true,
  checkExpirationInterval: 15 * 60 * 1000,
  expiration: 8 * 60 * 60 * 1000
});

app.use(
  session({
    name: 'techcorp.sid',
    secret: process.env.SESSION_SECRET,
    store,
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 8 * 60 * 60 * 1000,
      path: '/'
    }
  })
);

// Database health check.
app.get('/api/health', async (req, res) => {
  try {
    await db.query('SELECT 1');

    res.json({
      status: 'ok',
      database: 'connected'
    });
  } catch {
    res.status(503).json({
      status: 'degraded',
      database: 'unavailable'
    });
  }
});

// API routes.
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/lab', labRoutes);
app.use('/api', publicRoutes);

// Handle unknown endpoints.
app.use((req, res) => {
  res.status(404).json({
    message: 'Endpoint not found.'
  });
});

// Central error handler.
app.use((err, req, res, next) => {
  console.error(err);

  if (res.headersSent) {
    return next(err);
  }

  res.status(500).json({
    message: 'An unexpected server error occurred.'
  });
});

// Start the server after verifying database connectivity.
try {
  await db.query('SELECT 1');

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TechCorp API listening on port ${PORT}`);
  });
} catch (error) {
  console.error(
    'Cannot connect to MySQL. Check server/.env and run server/sql/schema.sql.',
    error.message
  );

  process.exit(1);
}
