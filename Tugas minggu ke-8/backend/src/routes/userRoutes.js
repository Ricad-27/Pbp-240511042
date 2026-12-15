import { Router } from 'express';
import User from '../models/User.js';
import WeightLog from '../models/WeightLog.js';
import { requireAuth } from '../middleware/auth.js';
import { requireCsrf } from '../middleware/csrf.js';
import { serializeUser } from '../utils/serializers.js';
import { isValidISODate, todayInAppTimezone } from '../utils/date.js';

const router = Router();
router.use(requireAuth);

router.get('/me', async (req, res) => {
  const user = await User.findById(req.session.userId);
  if (!user) return res.status(404).json({ ok: false, message: 'Profil tidak ditemukan.' });
  res.json({ ok: true, user: serializeUser(user) });
});

router.patch('/me', requireCsrf, async (req, res) => {
  const user = await User.findById(req.session.userId);
  if (!user) return res.status(404).json({ ok: false, message: 'Profil tidak ditemukan.' });
  const body = req.body || {};

  if (Object.hasOwn(body, 'targetWeight') && Object.keys(body).length === 1) {
    const target = Number(body.targetWeight);
    if (!Number.isFinite(target) || target < 10 || target > 350) return res.status(400).json({ ok: false, message: 'Target berat harus antara 10–350 kg.' });
    user.targetWeight = target;
    await user.save();
    return res.json({ ok: true, user: serializeUser(user) });
  }

  if (Object.hasOwn(body, 'calorieTarget') && Object.keys(body).length === 1) {
    const target = body.calorieTarget == null || body.calorieTarget === '' ? null : Number(body.calorieTarget);
    if (target !== null && (!Number.isFinite(target) || target < 800 || target > 6000)) return res.status(400).json({ ok: false, message: 'Target kalori harus antara 800–6000 kkal.' });
    user.calorieTarget = target;
    await user.save();
    return res.json({ ok: true, user: serializeUser(user) });
  }

  const name = String(body.name || '').trim();
  const bio = String(body.bio || '').trim();
  const heightCm = Number(body.heightCm);
  const weight = Number(body.weight);
  const targetWeight = Number(body.targetWeight);
  const birthDate = String(body.birthDate || '');
  const gender = String(body.gender || '');
  if (!name) return res.status(400).json({ ok: false, message: 'Nama lengkap wajib diisi.' });
  if (!Number.isFinite(heightCm) || heightCm < 50 || heightCm > 250) return res.status(400).json({ ok: false, message: 'Tinggi badan harus antara 50–250 cm.' });
  if (!Number.isFinite(weight) || weight < 10 || weight > 350) return res.status(400).json({ ok: false, message: 'Berat badan harus antara 10–350 kg.' });
  if (!Number.isFinite(targetWeight) || targetWeight < 10 || targetWeight > 350) return res.status(400).json({ ok: false, message: 'Target berat harus antara 10–350 kg.' });
  if (bio.length > 500) return res.status(400).json({ ok: false, message: 'Deskripsi maksimal 500 karakter.' });
  if (gender && !['L', 'P'].includes(gender)) return res.status(400).json({ ok: false, message: 'Jenis kelamin tidak valid.' });
  if (birthDate && !isValidISODate(birthDate)) return res.status(400).json({ ok: false, message: 'Tanggal lahir tidak valid.' });

  user.name = name;
  user.bio = bio;
  user.birthDate = birthDate;
  user.gender = gender;
  user.heightCm = heightCm;
  user.targetWeight = targetWeight;
  user.startWeight = body.weightMode === 'initial' ? weight : user.startWeight;
  await user.save();

  if (body.weightMode === 'initial') {
    const first = await WeightLog.findOne({ userId: user._id }).sort({ date: 1, createdAt: 1 });
    if (first) {
      first.weight = weight;
      first.note = first.note || 'Koreksi berat awal';
      await first.save();
    } else {
      await WeightLog.create({ userId: user._id, date: todayInAppTimezone(), weight, note: 'Berat awal' });
    }
  } else if (body.weightMode === 'latest') {
    await WeightLog.findOneAndUpdate(
      { userId: user._id, date: todayInAppTimezone() },
      { $set: { weight, note: 'Pembaruan dari profil' }, $setOnInsert: { userId: user._id, date: todayInAppTimezone() } },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );
  }

  res.json({ ok: true, user: serializeUser(user) });
});

export default router;
