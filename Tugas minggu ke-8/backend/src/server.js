import 'dotenv/config';
import express from 'express';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { connectDatabase } from './config/database.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import weightRoutes from './routes/weightRoutes.js';
import calorieRoutes from './routes/calorieRoutes.js';
import habitRoutes from './routes/habitRoutes.js';
import programRoutes from './routes/programRoutes.js';
import { errorHandler, notFound } from './middleware/errors.js';

const app = express();
const isProduction = process.env.NODE_ENV === 'production';
const port = Number(process.env.PORT) || 5000;
const sessionSecret = process.env.SESSION_SECRET;
const sessionName = process.env.SESSION_NAME || 'bmi.sid';

if (!sessionSecret || sessionSecret.length < 32 || sessionSecret.toLowerCase().includes('ganti-dengan-secret')) {
  throw new Error('SESSION_SECRET harus diganti dengan secret acak minimal 32 karakter. Periksa backend/.env.');
}

if (isProduction) app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'same-site' },
  contentSecurityPolicy: false
}));
app.use(express.json({ limit: '200kb' }));
app.use(express.urlencoded({ extended: false, limit: '20kb' }));

app.use(session({
  name: sessionName,
  secret: sessionSecret,
  resave: false,
  saveUninitialized: false,
  rolling: true,
  store: MongoStore.create({
    mongoUrl: process.env.MONGODB_URI,
    collectionName: 'sessions',
    ttl: 60 * 60 * 24 * 30,
    autoRemove: 'native'
  }),
  cookie: {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    path: '/',
    maxAge: 1000 * 60 * 60 * 24 * 7
  }
}));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { ok: false, message: 'Terlalu banyak percobaan. Coba kembali beberapa menit lagi.' }
});

app.get('/api/health', (req, res) => res.json({ ok: true, service: 'BMI Tracker API', database: 'connected' }));
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/weight-logs', weightRoutes);
app.use('/api/calorie-logs', calorieRoutes);
app.use('/api/habits', habitRoutes);
app.use('/api/programs', programRoutes);
app.use(notFound);
app.use(errorHandler);

await connectDatabase();
app.listen(port, () => console.log(`BMI Tracker API berjalan di http://localhost:${port}`));
