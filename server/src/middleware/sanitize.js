/**
 * Recursively removes keys starting with "$" or containing "." to prevent
 * MongoDB operator / NoSQL injection in req.body and req.params.
 * Safe with Express 5 (does not reassign read-only req.query getter).
 */
const stripDangerousKeys = (obj) => {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(stripDangerousKeys);
  const clean = {};
  for (const [key, value] of Object.entries(obj)) {
    if (key.startsWith('$') || key.includes('.')) {
      continue;
    }
    clean[key] = stripDangerousKeys(value);
  }
  return clean;
};

export const sanitizeInputs = (req, _res, next) => {
  if (req.body && typeof req.body === 'object') {
    req.body = stripDangerousKeys(req.body);
  }
  if (req.params && typeof req.params === 'object') {
    for (const k of Object.keys(req.params)) {
      if (k.startsWith('$') || k.includes('.')) {
        delete req.params[k];
      }
    }
  }
  next();
};
