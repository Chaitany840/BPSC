/**
 * Recursively removes keys starting with "$", containing ".", or matching
 * prototype-pollution keys (__proto__, constructor, prototype) from req.body
 * and req.params, with a nesting depth cap to guard against stack-overflow DoS.
 * Safe with Express 5 (does not reassign read-only req.query getter).
 */
const BLOCKED_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const MAX_DEPTH = 12;

const stripDangerousKeys = (obj, depth = 0) => {
  if (depth > MAX_DEPTH || !obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map((item) => stripDangerousKeys(item, depth + 1));
  const clean = {};
  for (const [key, value] of Object.entries(obj)) {
    if (key.startsWith('$') || key.includes('.') || BLOCKED_KEYS.has(key)) {
      continue;
    }
    clean[key] = stripDangerousKeys(value, depth + 1);
  }
  return clean;
};

export const sanitizeInputs = (req, _res, next) => {
  if (req.body && typeof req.body === 'object') {
    req.body = stripDangerousKeys(req.body);
  }
  if (req.params && typeof req.params === 'object') {
    for (const k of Object.keys(req.params)) {
      if (k.startsWith('$') || k.includes('.') || BLOCKED_KEYS.has(k)) {
        delete req.params[k];
      }
    }
  }
  next();
};
