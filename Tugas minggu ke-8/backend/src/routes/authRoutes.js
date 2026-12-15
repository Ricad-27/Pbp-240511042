import { Router } from 'express';
import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import WeightLog from '../models/WeightLog.js';
import { requireAuth } from '../middleware/auth.js';
import { issueCsrfToken, requireCsrf } from '../middleware/csrf.js';
import { serializeUser } from '../utils/serializers.js';
import { isValidISODate, todayInAppTimezone } from '../utils/date.js';

const router = Router();

function regenerateSession(req, userId, remember = true) {
  return new Promise((resolve, reject) => {
    req.session.regenerate(error => {
      if (error) return reject(error);
      req.session.userId = String(userId);
      req.session.csrfToken = randomBytes(32).toString('hex');
      req.session.cookie.maxAge = remember ? 1000 * 60 * 60 * 24 * 30 : null;
      req.session.save(saveError => saveError ? reject(saveError) : resolve(req.session.csrfToken));
    });
  });
}

router.get('/csrf', issueCsrfToken);

router.get('/session', async (req, res) => {
  if (!req.session.userId) return res.json({ ok: true, authenticated: false, user: null });
  const user = await User.findById(req.session.userId);
  if (!user) {
    req.session.destroy(() => {});
    return res.json({ ok: true, authenticated: false, user: null });
  }
  res.json({ ok: true, authenticated: true, user: serializeUser(user) });
});

router.post('/register', requireCsrf, async (req, res) => {
  const { name, email, password, passwordConfirm, birthDate = '', gender = '', heightCm, weight, targetWeight, terms } = req.body || {};
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const cleanName = String(name || '').trim();
  const height = Number(heightCm);
  const initialWeight = Number(weight);
  const target = targetWeight === '' || targetWeight == null ? initialWeight : Number(targetWeight);

  if (!cleanName) return res.status(400).json({ ok: false, message: 'Nama lengkap wajib diisi.' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) return res.status(400).json({ ok: false, message: 'Format email belum benar.' });
  if (password !== passwordConfirm) return res.status(400).json({ ok: false, message: 'Konfirmasi password tidak sama.' });
  if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) return res.status(400).json({ ok: false, message: 'Password minimal 8 karakter dan maksimal 72 byte.' });
  if (!Number.isFinite(height) || height < 50 || height > 250) return res.status(400).json({ ok: false, message: 'Tinggi badan harus antara 50–250 cm.' });
  if (!Number.isFinite(initialWeight) || initialWeight < 10 || initialWeight > 350) return res.status(400).json({ ok: false, message: 'Berat badan harus antara 10–350 kg.' });
  if (!Number.isFinite(target) || target < 10 || target > 350) return res.status(400).json({ ok: false, message: 'Target berat harus antara 10–350 kg.' });
  if (!['', 'L', 'P'].includes(gender)) return res.status(400).json({ ok: false, message: 'Jenis kelamin tidak valid.' });
  if (birthDate && (!isValidISODate(birthDate) || birthDate > todayInAppTimezone())) return res.status(400).json({ ok: false, message: 'Tanggal lahir tidak valid.' });
  if (terms !== true) return res.status(400).json({ ok: false, message: 'Persetujuan syarat dan ketentuan wajib dicentang.' });

  const exists = await User.exists({ email: normalizedEmail });
  if (exists) return res.status(409).json({ ok: false, message: 'Email sudah terdaftar. Silakan masuk.' });

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    name: cleanName, email: normalizedEmail, passwordHash,
    birthDate: birthDate || '', gender, heightCm: height,
    startWeight: initialWeight, targetWeight: target
  });

  try {
    await WeightLog.create({ userId: user._id, date: todayInAppTimezone(), weight: initialWeight, note: 'Berat awal' });
    const csrfToken = await regenerateSession(req, user._id, true);
    res.status(201).json({ ok: true, user: serializeUser(user), csrfToken });
  } catch (error) {
    await WeightLog.deleteMany({ userId: user._id });
    await User.findByIdAndDelete(user._id);
    throw error;
  }
});

router.post('/login', requireCsrf, async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  if (!email || !password) return res.status(400).json({ ok: false, message: 'Email dan password wajib diisi.' });
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ ok: false, message: 'Email atau password salah.' });
  }
  const csrfToken = await regenerateSession(req, user._id, req.body?.remember !== false);
  res.json({ ok: true, user: serializeUser(user), csrfToken });
});

router.post('/logout', requireAuth, requireCsrf, async (req, res, next) => {
  const cookieName = process.env.SESSION_NAME || 'bmi.sid';
  req.session.destroy(error => {
    if (error) return next(error);
    res.clearCookie(cookieName, {
      httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/'
    });
    res.json({ ok: true, message: 'Anda sudah keluar.' });
  });
});

export default router;
