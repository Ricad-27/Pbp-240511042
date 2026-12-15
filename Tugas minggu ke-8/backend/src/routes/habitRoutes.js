import { Router } from 'express';
import HabitLog from '../models/HabitLog.js';
import { requireAuth } from '../middleware/auth.js';
import { requireCsrf } from '../middleware/csrf.js';
import { isValidISODate, todayInAppTimezone } from '../utils/date.js';

const router = Router();
router.use(requireAuth);

router.get('/today', async (req, res) => {
  const date = String(req.query.date || todayInAppTimezone());
  if (!isValidISODate(date) || date > todayInAppTimezone()) return res.status(400).json({ ok: false, message: 'Tanggal kebiasaan tidak valid.' });
  const rows = await HabitLog.find({ userId: req.session.userId, date });
  const habits = Object.fromEntries(rows.map(row => [row.habitKey, row.checked]));
  res.json({ ok: true, date, habits });
});

router.put('/', requireCsrf, async (req, res) => {
  const habitKey = String(req.body?.habitKey || '').trim();
  const date = String(req.body?.date || todayInAppTimezone());
  const checked = req.body?.checked;
  if (!habitKey || habitKey.length > 80) return res.status(400).json({ ok: false, message: 'Kunci kebiasaan tidak valid.' });
  if (!isValidISODate(date) || date > todayInAppTimezone()) return res.status(400).json({ ok: false, message: 'Tanggal kebiasaan tidak valid.' });
  if (typeof checked !== 'boolean') return res.status(400).json({ ok: false, message: 'Status kebiasaan harus berupa boolean.' });
  await HabitLog.findOneAndUpdate(
    { userId: req.session.userId, date, habitKey },
    { $set: { checked }, $setOnInsert: { userId: req.session.userId, date, habitKey } },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
  );
  const rows = await HabitLog.find({ userId: req.session.userId, date });
  res.json({ ok: true, date, habits: Object.fromEntries(rows.map(row => [row.habitKey, row.checked])) });
});

export default router;
