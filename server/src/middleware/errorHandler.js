export const notFoundHandler = (_req, res) => {
  res.status(404).json({ error: 'Route not found.' });
};

export const errorHandler = (err, _req, res, _next) => {
  const status = err.statusCode || (err.name === 'ValidationError' ? 400 : 500);
  if (err.code === 11000) {
    return res.status(409).json({
      error: 'Duplicate record already exists.',
      fields: Object.keys(err.keyPattern || {}),
    });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ error: `Invalid identifier format for ${err.path}.` });
  }
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ error: 'Uploaded file exceeds the 5 MB limit.' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request payload is too large.' });
  }
  if (status >= 500) {
    console.error('[Server Error]', err.message);
  }
  const safeMessage =
    status >= 500 && process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err.message || 'Internal server error';
  res.status(status).json({
    error: safeMessage,
    ...(process.env.NODE_ENV === 'development' && status >= 500 ? { stack: err.stack } : {}),
  });
};
