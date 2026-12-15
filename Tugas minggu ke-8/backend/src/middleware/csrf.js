import { randomBytes, timingSafeEqual } from 'node:crypto';

export function issueCsrfToken(req, res) {
  if (!req.session.csrfToken) req.session.csrfToken = randomBytes(32).toString('hex');
  res.json({ ok: true, csrfToken: req.session.csrfToken });
}

export function requireCsrf(req, res, next) {
  const expected = req.session?.csrfToken;
  const supplied = req.get('x-csrf-token');
  if (!expected || !supplied) {
    return res.status(403).json({ ok: false, message: 'Token keamanan tidak ditemukan. Muat ulang halaman lalu coba lagi.' });
  }
  const expectedBuffer = Buffer.from(expected);
  const suppliedBuffer = Buffer.from(supplied);
  if (expectedBuffer.length !== suppliedBuffer.length || !timingSafeEqual(expectedBuffer, suppliedBuffer)) {
    return res.status(403).json({ ok: false, message: 'Token keamanan tidak valid. Muat ulang halaman lalu coba lagi.' });
  }
  next();
}
