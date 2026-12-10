import express from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { env, resolveRootDir } from '../config/env';

export const authRouter = express.Router();

const CREDENTIALS_FILE = path.join(resolveRootDir(), 'cms-credentials.json');
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

export interface AdminCredentials {
  email: string;
  passwordHash: string;
  updatedAt: string;
}

export interface AdminTokenPayload {
  sub: string;
  role: string;
  iat: number;
  exp: number;
}

declare global {
  namespace Express {
    interface Request {
      adminUser?: {
        email: string;
        role: string;
      };
    }
  }
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

function verifyScryptPassword(password: string, storedHash: string): boolean {
  if (!storedHash || !storedHash.startsWith('scrypt:')) return false;
  const parts = storedHash.split(':');
  if (parts.length !== 3) return false;
  const [, salt, hashHex] = parts;
  if (!salt || !hashHex) return false;

  try {
    const expected = Buffer.from(hashHex, 'hex');
    const actual = crypto.scryptSync(password, salt, 64);
    if (expected.length !== actual.length) return false;
    return crypto.timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

function constantTimeStringEqual(a: string, b: string): boolean {
  const digestA = crypto.createHmac('sha256', env.sessionSecret).update(a).digest();
  const digestB = crypto.createHmac('sha256', env.sessionSecret).update(b).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function signAdminToken(email: string): string {
  const now = Date.now();
  const payload: AdminTokenPayload = {
    sub: email,
    role: 'Super Admin',
    iat: now,
    exp: now + TOKEN_TTL_MS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', env.sessionSecret)
    .update(payloadB64)
    .digest('base64url');
  return `${payloadB64}.${signature}`;
}

export function verifyAdminToken(token: string): AdminTokenPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return null;

  try {
    const expectedSig = crypto
      .createHmac('sha256', env.sessionSecret)
      .update(payloadB64)
      .digest();
    const actualSig = Buffer.from(sigB64, 'base64url');
    if (expectedSig.length !== actualSig.length) return null;
    if (!crypto.timingSafeEqual(expectedSig, actualSig)) return null;

    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf-8')) as AdminTokenPayload;
    if (!payload.sub || typeof payload.exp !== 'number' || payload.exp <= Date.now()) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function requireAdminAuth(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
) {
  const authHeader = req.headers.authorization || '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  const token = match?.[1]?.trim();

  if (!token) {
    return res.status(401).json({ error: 'Authentication required. Please sign in.' });
  }

  const payload = verifyAdminToken(token);
  if (!payload) {
    return res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
  }

  req.adminUser = { email: payload.sub, role: payload.role || 'Super Admin' };
  next();
}

function readStoredCredentials(): AdminCredentials | null {
  if (!fs.existsSync(CREDENTIALS_FILE)) return null;
  try {
    const raw = fs.readFileSync(CREDENTIALS_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.email === 'string' &&
      parsed.email.trim() &&
      typeof parsed.passwordHash === 'string' &&
      parsed.passwordHash.startsWith('scrypt:')
    ) {
      return parsed as AdminCredentials;
    }
  } catch (e) {
    console.error('Error reading credentials file:', e);
  }
  return null;
}

function saveCredentials(creds: AdminCredentials) {
  fs.writeFileSync(CREDENTIALS_FILE, JSON.stringify(creds, null, 2));
}

function isEnvConfigured(): boolean {
  return Boolean(env.adminPassword && env.adminPassword.trim().length > 0);
}

// Auth Status (never exposes secrets)
const handleStatus = (req: express.Request, res: express.Response) => {
  const configuredByEnv = isEnvConfigured();
  const stored = readStoredCredentials();
  const needsSetup = !configuredByEnv && !stored;
  res.json({
    needsSetup,
    configuredByEnv,
  });
};

authRouter.get('/auth/status', handleStatus);
authRouter.get('/auth-status', handleStatus);

// One-time First-Run Admin Setup when no env password & no saved hash exists
authRouter.post('/auth/setup', (req, res) => {
  const configuredByEnv = isEnvConfigured();
  const stored = readStoredCredentials();
  if (configuredByEnv || stored) {
    return res.status(403).json({ error: 'Admin account is already configured.' });
  }

  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Please provide a valid admin email address.' });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters long.' });
  }

  const newCreds: AdminCredentials = {
    email,
    passwordHash: hashPassword(password),
    updatedAt: new Date().toISOString(),
  };

  try {
    saveCredentials(newCreds);
    const token = signAdminToken(newCreds.email);
    res.json({
      token,
      user: {
        email: newCreds.email,
        role: 'Super Admin',
        lastLogin: new Date().toISOString(),
      },
    });
  } catch (err) {
    console.error('Error saving initial admin credentials:', err);
    res.status(500).json({ error: 'Failed to save admin credentials.' });
  }
});

// Login endpoint
const handleLogin = (req: express.Request, res: express.Response) => {
  const configuredByEnv = isEnvConfigured();
  const stored = readStoredCredentials();

  if (!configuredByEnv && !stored) {
    return res.status(403).json({
      error: 'Initial admin setup is required before signing in.',
      needsSetup: true,
    });
  }

  const emailInput = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const passwordInput = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!emailInput || !passwordInput) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  let authenticatedEmail: string | null = null;

  if (configuredByEnv) {
    const expectedEmail = (env.adminEmail || stored?.email || '').trim().toLowerCase();
    const emailMatches = expectedEmail ? constantTimeStringEqual(emailInput, expectedEmail) : true;
    const passwordMatches = constantTimeStringEqual(passwordInput, env.adminPassword);
    if (emailMatches && passwordMatches) {
      authenticatedEmail = expectedEmail || emailInput;
    }
  } else if (stored) {
    const emailMatches = constantTimeStringEqual(emailInput, stored.email.trim().toLowerCase());
    const passwordMatches = verifyScryptPassword(passwordInput, stored.passwordHash);
    if (emailMatches && passwordMatches) {
      authenticatedEmail = stored.email;
    }
  }

  if (!authenticatedEmail) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const token = signAdminToken(authenticatedEmail);
  res.json({
    token,
    user: {
      email: authenticatedEmail,
      role: 'Super Admin',
      lastLogin: new Date().toISOString(),
    },
  });
};

authRouter.post('/login', handleLogin);
authRouter.post('/auth/login', handleLogin);

// Verify current in-memory Bearer token
authRouter.get('/auth/verify', requireAdminAuth, (req, res) => {
  res.json({
    valid: true,
    user: req.adminUser,
  });
});

// Profile endpoint (requires valid Bearer token)
const handleProfile = (req: express.Request, res: express.Response) => {
  const configuredByEnv = isEnvConfigured();
  const stored = readStoredCredentials();
  const email = configuredByEnv
    ? env.adminEmail || req.adminUser?.email || stored?.email || ''
    : stored?.email || req.adminUser?.email || '';

  res.json({
    email,
    role: 'Super Admin',
    lastUpdated: stored?.updatedAt || null,
    configuredByEnv,
  });
};

authRouter.get('/profile', requireAdminAuth, handleProfile);
authRouter.get('/auth/profile', requireAdminAuth, handleProfile);

// Update credentials endpoint (requires valid Bearer token & current password)
const handleUpdateCredentials = (req: express.Request, res: express.Response) => {
  if (isEnvConfigured()) {
    return res.status(400).json({
      error:
        'Admin credentials are currently overridden by server environment secrets (ADMIN_EMAIL / ADMIN_PASSWORD). Update them in Settings -> Secrets.',
    });
  }

  const stored = readStoredCredentials();
  if (!stored) {
    return res.status(400).json({ error: 'Admin account is not yet initialized.' });
  }

  const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
  const newEmailRaw = typeof req.body?.newEmail === 'string' ? req.body.newEmail.trim().toLowerCase() : '';
  const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

  if (!currentPassword) {
    return res.status(400).json({ error: 'Current password is required to authorize changes.' });
  }

  if (!verifyScryptPassword(currentPassword, stored.passwordHash)) {
    return res.status(401).json({ error: 'Current password is incorrect.' });
  }

  if (newEmailRaw && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmailRaw)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }

  if (newPassword && newPassword.length < 8) {
    return res.status(400).json({ error: 'New password must be at least 8 characters long.' });
  }

  const updatedCreds: AdminCredentials = {
    email: newEmailRaw || stored.email,
    passwordHash: newPassword ? hashPassword(newPassword) : stored.passwordHash,
    updatedAt: new Date().toISOString(),
  };

  try {
    saveCredentials(updatedCreds);
    const refreshedToken = signAdminToken(updatedCreds.email);
    res.json({
      success: true,
      token: refreshedToken,
      message: 'Admin credentials updated successfully on the server!',
      user: {
        email: updatedCreds.email,
        role: 'Super Admin',
        lastUpdated: updatedCreds.updatedAt,
      },
    });
  } catch (err) {
    console.error('Error saving credentials:', err);
    res.status(500).json({ error: 'Failed to write credentials to server.' });
  }
};

authRouter.post('/update-credentials', requireAdminAuth, handleUpdateCredentials);
authRouter.post('/auth/update-credentials', requireAdminAuth, handleUpdateCredentials);
