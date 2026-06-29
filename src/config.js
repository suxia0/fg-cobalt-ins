import dotenv from 'dotenv';

dotenv.config();

const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3000'),
  listenAddress: process.env.LISTEN_ADDRESS || '0.0.0.0',
  apiUrl: process.env.API_URL || 'http://localhost:3000',
  
  // CORS
  corsOrigin: process.env.CORS_ORIGIN || '*',
  
  // Rate Limiting
  rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'),
  rateLimitMax: parseInt(process.env.RATE_LIMIT_MAX || '100'),
  
  // Instagram
  instagramCookie: process.env.INSTAGRAM_COOKIE || '',
  
  // Redis (optional)
  redisUrl: process.env.REDIS_URL || '',
  
  // Proxy (optional)
  httpProxy: process.env.HTTP_PROXY || '',
  httpsProxy: process.env.HTTPS_PROXY || '',
};

export default config;
