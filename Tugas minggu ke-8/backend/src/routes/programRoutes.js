import { Router } from 'express';
import UserProgram from '../models/UserProgram.js';
import { requireAuth } from '../middleware/auth.js';
import { requireCsrf } from '../middleware/csrf.js';
import { serializeProgram } from '../utils/serializers.js';
import { todayInAppTimezone } from '../utils/date.js';

const router = Router();
router.use(requireAuth);

router.get('/current', async (req, res) => {
  const program = await UserProgram.findOne({ userId: req.session.userId, status: 'active' }).sort({ createdAt: -1 });
  res.json({ ok: true, program: serializeProgram(program) });
});

router.post('/', requireCsrf, async (req, res) => {
  const type = String(req.body?.type || '');
  if (!['diet', 'gemuk'].includes(type)) return res.status(400).json({ ok: false, message: 'Jenis program tidak valid.' });
  const userId = req.session.userId;
  const current = await UserProgram.findOne({ userId, status: 'active' }).sort({ createdAt: -1 });
  if (current?.type === type) return res.json({ ok: true, program: serializeProgram(current) });
  await UserProgram.updateMany({ userId, status: 'active' }, { $set: { status: 'stopped' } });
  const program = await UserProgram.create({ userId, type, startedAt: todayInAppTimezone(), status: 'active' });
  res.status(201).json({ ok: true, program: serializeProgram(program) });
});

export default router;
