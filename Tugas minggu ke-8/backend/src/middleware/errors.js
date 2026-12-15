export function notFound(req, res) {
  res.status(404).json({ ok: false, message: `Endpoint tidak ditemukan: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error?.code === 11000) {
    const message = error.keyPattern?.email
      ? 'Email sudah terdaftar. Silakan masuk.'
      : 'Data pada tanggal tersebut sudah tersedia.';
    return res.status(409).json({ ok: false, message });
  }
  if (error?.name === 'ValidationError' || error?.name === 'CastError') {
    return res.status(400).json({ ok: false, message: error.message });
  }
  console.error(error);
  res.status(error.status || 500).json({
    ok: false,
    message: error.status ? error.message : 'Terjadi kesalahan pada server.'
  });
}
