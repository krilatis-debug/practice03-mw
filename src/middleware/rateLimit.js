import { AppError } from '../errors.js';

export function rateLimit({ max = 20, windowMs = 60_000 } = {}) {
  const hits = new Map();

  const timer = setInterval(() => {
    const now = Date.now();
    for (const [ip, rec] of hits) {
      if (rec.resetAt <= now) hits.delete(ip);
    }
  }, windowMs);
  timer.unref();

  return function rateLimitMiddleware(req, res, next) {
    const now = Date.now();
    let rec = hits.get(req.ip);
    if (!rec || rec.resetAt <= now) {
      rec = { count: 0, resetAt: now + windowMs };
      hits.set(req.ip, rec);
    }
    rec.count++;

    res.setHeader('X-RateLimit-Limit', max);
    res.setHeader('X-RateLimit-Remaining', Math.max(0, max - rec.count));

    if (rec.count > max) {
      res.setHeader('Retry-After', Math.ceil((rec.resetAt - now) / 1000));
      return next(AppError.tooMany());
    }
    next();
  };
}