import rateLimit from 'express-rate-limit';

export function createAuthLimiter(maxRequests = Number(process.env.AUTH_RATE_LIMIT_MAX || 25)) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    max: maxRequests,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many authentication attempts. Please try again in 15 minutes.' },
  });
}

export function createPublicWriteLimiter(maxRequests = Number(process.env.WAITLIST_RATE_LIMIT_MAX || 15)) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    max: maxRequests,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many waitlist submissions from this IP. Please try again shortly.' },
  });
}

export function createGeneralApiLimiter(maxRequests = Number(process.env.API_RATE_LIMIT_MAX || 400)) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    max: maxRequests,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Rate limit exceeded. Please slow down briefly.' },
  });
}
