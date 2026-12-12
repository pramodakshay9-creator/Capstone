import crypto from 'node:crypto';
import dotenv from 'dotenv';

dotenv.config();

// In-memory cryptographic fallbacks ensure JWT signing works safely before external secrets are set.
const fallbackAccessSecret = crypto.randomBytes(32).toString('hex');
const fallbackRefreshSecret = crypto.randomBytes(32).toString('hex');

export const env = {
  port: Number(process.env.PORT || 3000),
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  mongodbUri: (process.env.MONGODB_URI || '').trim(),
  jwtAccessSecret: (process.env.JWT_ACCESS_SECRET || '').trim() || fallbackAccessSecret,
  jwtRefreshSecret: (process.env.JWT_REFRESH_SECRET || '').trim() || fallbackRefreshSecret,
  accessTokenTtl: process.env.JWT_ACCESS_TTL || '15m',
  refreshTokenTtlDays: Number(process.env.JWT_REFRESH_DAYS || 7),
  rememberMeDays: Number(process.env.JWT_REMEMBER_DAYS || 30),
  corsOrigins: (process.env.CORS_ORIGIN || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  appUrl: (process.env.APP_URL || '').trim(),
  adminSetupSecret: (process.env.ADMIN_SETUP_SECRET || '').trim(),
};
