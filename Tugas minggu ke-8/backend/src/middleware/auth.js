export function requireAuth(req, res, next) {
  if (!req.session?.userId) {
    return res.status(401).json({ ok: false, message: 'Sesi tidak ditemukan. Silakan masuk kembali.' });
  }
  next();
}
