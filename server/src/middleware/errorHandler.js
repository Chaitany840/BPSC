export const notFoundHandler = (req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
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
  if (status >= 500) {
    console.error('[Server Error]', err);
  }
  res.status(status).json({
    error: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && status >= 500 ? { stack: err.stack } : {}),
  });
};
