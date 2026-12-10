import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';

// Load .env from backend directory first, then root directory fallback
dotenv.config({ path: path.resolve(process.cwd(), 'backend/.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const isDist = process.argv[1]
  ? process.argv[1].includes('dist') || process.argv[1].endsWith('.cjs')
  : false;

export function resolveRootDir(): string {
  const cwd = process.cwd();
  if (
    fs.existsSync(path.join(cwd, 'cms-data.json')) ||
    fs.existsSync(path.join(cwd, 'package.json'))
  ) {
    return cwd;
  }
  const parent = path.resolve(cwd, '..');
  if (
    fs.existsSync(path.join(parent, 'cms-data.json')) ||
    fs.existsSync(path.join(parent, 'package.json'))
  ) {
    return parent;
  }
  return cwd;
}

export const env = {
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || (isDist ? 'production' : 'development'),
  adminEmail: (process.env.ADMIN_EMAIL || '').trim(),
  adminPassword: process.env.ADMIN_PASSWORD || '',
  sessionSecret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),
  googleMapsApiKey:
    process.env.GOOGLE_MAPS_API_KEY ||
    process.env.VITE_GOOGLE_MAPS_API_KEY ||
    '',
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  allowedOrigins: (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  smtpHost: process.env.SMTP_HOST || 'smtp.gmail.com',
  smtpPort: parseInt(process.env.SMTP_PORT || '465', 10),
  smtpSecure: process.env.SMTP_SECURE !== 'false',
  smtpUser: process.env.SMTP_USER || '',
  smtpPass: (process.env.SMTP_PASS || '').replace(/\s+/g, ''),
};
