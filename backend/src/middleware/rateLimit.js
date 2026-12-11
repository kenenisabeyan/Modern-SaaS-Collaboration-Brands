/**
 * Lightweight zero-dependency sliding-window rate limiter middleware.
 */
export function createRateLimiter({
  windowMs = 15 * 60 * 1000,
  max = 25,
  message = 'Too many attempts. Please wait a moment and try again.',
  skip = () => false,
} = {}) {
  const buckets = new Map();

  const cleanup = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of buckets.entries()) {
      if (now >= entry.resetAt) buckets.delete(key);
    }
  }, Math.min(windowMs, 60 * 1000));
  if (typeof cleanup.unref === 'function') cleanup.unref();

  return (req, res, next) => {
    if (skip(req)) return next();

    const now = Date.now();
    const clientIp =
      req.ip ||
      req.headers?.['x-forwarded-for']?.split(',')[0]?.trim() ||
      req.socket?.remoteAddress ||
      'unknown';
    const key = `${clientIp}:${req.baseUrl || ''}${req.path || ''}`;

    let entry = buckets.get(key);
    if (!entry || now >= entry.resetAt) {
      entry = { count: 0, resetAt: now + windowMs };
      buckets.set(key, entry);
    }

    entry.count += 1;
    const remaining = Math.max(0, max - entry.count);
    res.setHeader('X-RateLimit-Limit', String(max));
    res.setHeader('X-RateLimit-Remaining', String(remaining));

    if (entry.count > max) {
      const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        success: false,
        message,
        code: 'RATE_LIMITED',
      });
    }

    return next();
  };
}
