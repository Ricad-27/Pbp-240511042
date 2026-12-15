import { Router } from 'express';
import WeightLog from '../models/WeightLog.js';
import { requireAuth } from '../middleware/auth.js';
import { requireCsrf } from '../middleware/csrf.js';
import { serializeWeight } from '../utils/serializers.js';
import { isValidISODate, todayInAppTimezone } from '../utils/date.js';

const router = Router();
router.use(requireAuth);

function validateWeightPayload(body) {
  const date = String(body?.date || '');
  const weight = Number(body?.weight);
  const note = String(body?.note || '').trim();
  if (!isValidISODate(date)) return { error: 'Tanggal penimbangan tidak valid.' };
  if (date > todayInAppTimezone()) return { error: 'Tanggal penimbangan tidak boleh di masa depan.' };
  if (!Number.isFinite(weight) || weight < 10 || weight > 350) return { error: 'Berat badan harus antara 10–350 kg.' };
  if (note.length > 500) return { error: 'Catatan maksimal 500 karakter.' };
  return { date, weight, note };
}

router.get('/', async (req, res) => {
  const rows = await WeightLog.find({ userId: req.session.userId }).sort({ date: 1, createdAt: 1 }).limit(1000);
  res.json({ ok: true, logs: rows.map(serializeWeight) });
});

router.post('/', requireCsrf, async (req, res) => {
  const value = validateWeightPayload(req.body);
  if (value.error) return res.status(400).json({ ok: false, message: value.error });
  try {
    const row = await WeightLog.create({ ...value, userId: req.session.userId });
    res.status(201).json({ ok: true, log: serializeWeight(row) });
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({ ok: false, message: 'Sudah ada catatan pada tanggal tersebut. Ubah catatan yang sudah ada.' });
    throw error;
  }
});

router.put('/:id', requireCsrf, async (req, res) => {
  const value = validateWeightPayload(req.body);
  if (value.error) return res.status(400).json({ ok: false, message: value.error });
  try {
    const row = await WeightLog.findOneAndUpdate(
      { _id: req.params.id, userId: req.session.userId },
      { $set: value }, { new: true, runValidators: true }
    );
    if (!row) return res.status(404).json({ ok: false, message: 'Catatan penimbangan tidak ditemukan.' });
    res.json({ ok: true, log: serializeWeight(row) });
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({ ok: false, message: 'Tanggal tersebut sudah memiliki catatan lain.' });
    throw error;
  }
});

router.delete('/:id', requireCsrf, async (req, res) => {
  const count = await WeightLog.countDocuments({ userId: req.session.userId });
  if (count <= 1) return res.status(400).json({ ok: false, message: 'Minimal harus ada satu catatan berat badan.' });
  const row = await WeightLog.findOneAndDelete({ _id: req.params.id, userId: req.session.userId });
  if (!row) return res.status(404).json({ ok: false, message: 'Catatan penimbangan tidak ditemukan.' });
  res.json({ ok: true, message: 'Catatan penimbangan dihapus.' });
});

export default router;
