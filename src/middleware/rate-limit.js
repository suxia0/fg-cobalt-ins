import rateLimit from 'express-rate-limit';
import config from '../config.js';

let store = null;

/**
 * Setup rate limiting
 */
export async function setupRateLimit() {
  if (config.redisUrl) {
    try {
      const RedisStore = (await import('rate-limit-redis')).default;
      const redis = (await import('redis')).createClient({
        url: config.redisUrl
      });
      await redis.connect();
      store = new RedisStore({
        client: redis,
        prefix: 'instagram-parser-ratelimit:'
      });
      console.log('✅ Rate limiting with Redis');
    } catch (error) {
      console.warn('⚠️  Redis rate limit setup failed, using memory store:', error.message);
      store = null;
    }
  }

  return rateLimit({
    windowMs: config.rateLimitWindowMs,
    max: config.rateLimitMax,
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => req.path === '/health' || req.path === '/info',
    handler: (req, res) => {
      res.status(429).json({
        status: 'error',
        code: 'RATE_LIMIT_EXCEEDED',
        message: `Too many requests, please try again later`,
        retryAfter: req.rateLimit.resetTime
      });
    },
    store: store || undefined
  });
}
