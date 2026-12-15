import { Router } from 'express';
import CalorieLog from '../models/CalorieLog.js';
import { requireAuth } from '../middleware/auth.js';
import { requireCsrf } from '../middleware/csrf.js';
import { serializeCalorie } from '../utils/serializers.js';
import { todayInAppTimezone } from '../utils/date.js';

const router = Router();
router.use(requireAuth);

router.get('/', async (req, res) => {
  const rows = await CalorieLog.find({ userId: req.session.userId }).sort({ date: 1, createdAt: 1 }).limit(2000);
  res.json({ ok: true, logs: rows.map(serializeCalorie) });
});

router.post('/', requireCsrf, async (req, res) => {
  const mealTime = String(req.body?.mealTime || '').trim();
  const foodName = String(req.body?.foodName || '').trim();
  const calories = Number(req.body?.calories);
  if (!mealTime || mealTime.length > 40) return res.status(400).json({ ok: false, message: 'Waktu makan wajib dipilih.' });
  if (!foodName || foodName.length > 120) return res.status(400).json({ ok: false, message: 'Nama makanan wajib diisi (maksimal 120 karakter).' });
  if (!Number.isFinite(calories) || calories < 1 || calories > 5000) return res.status(400).json({ ok: false, message: 'Kalori harus antara 1–5000 kkal.' });
  const row = await CalorieLog.create({ userId: req.session.userId, date: todayInAppTimezone(), mealTime, foodName, calories });
  res.status(201).json({ ok: true, log: serializeCalorie(row) });
});

router.delete('/:id', requireCsrf, async (req, res) => {
  const row = await CalorieLog.findOneAndDelete({ _id: req.params.id, userId: req.session.userId });
  if (!row) return res.status(404).json({ ok: false, message: 'Catatan makanan tidak ditemukan.' });
  res.json({ ok: true, message: 'Catatan makanan dihapus.' });
});

export default router;
