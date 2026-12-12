import bcrypt from 'bcryptjs';
import type { Request, Response } from 'express';
import { z } from 'zod';
import { env } from '../config/env.ts';
import { User } from '../models/User.ts';
import {
  REFRESH_COOKIE_NAME,
  clearRefreshCookie,
  generateResetToken,
  hashToken,
  setRefreshCookie,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../utils/tokens.ts';

export const signupSchema = z
  .object({
    name: z.string().trim().min(2, 'Full name must be at least 2 characters').max(80),
    email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
    phone: z.string().trim().min(7, 'Please enter a valid phone number').max(30),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(128)
      .regex(/[A-Za-z]/, 'Password must include at least one letter')
      .regex(/[0-9]/, 'Password must include at least one number'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
  remember: z.boolean().optional().default(false),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().trim().min(10, 'Invalid reset token'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(128)
      .regex(/[A-Za-z]/, 'Password must include at least one letter')
      .regex(/[0-9]/, 'Password must include at least one number'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const adminSetupSchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().email().toLowerCase(),
    phone: z.string().trim().min(7).max(30),
    password: z
      .string()
      .min(8)
      .max(128)
      .regex(/[A-Za-z]/, 'Password must include a letter')
      .regex(/[0-9]/, 'Password must include a number'),
    confirmPassword: z.string(),
    setupSecret: z.string().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

function formatUser(user: InstanceType<typeof User>) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    recentActivities: (user.recentActivities || []).slice(0, 12),
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export async function signup(req: Request, res: Response): Promise<void> {
  const { name, email, phone, password } = req.body as z.infer<typeof signupSchema>;

  const existing = await User.findOne({ email });
  if (existing) {
    res.status(409).json({ message: 'An account with this email address already exists.' });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = new User({
    name,
    email,
    phone,
    passwordHash,
    role: 'user',
    recentActivities: [
      {
        action: 'Account Created',
        detail: 'Joined VANTA R Private Client Atelier',
        createdAt: new Date(),
      },
    ],
  });

  const refreshToken = signRefreshToken(String(user._id), true);
  user.refreshTokenHash = hashToken(refreshToken);
  await user.save();

  const accessToken = signAccessToken({
    id: String(user._id),
    role: user.role,
    email: user.email,
  });

  setRefreshCookie(req, res, refreshToken, true);
  res.status(201).json({
    message: 'Account created successfully.',
    accessToken,
    user: formatUser(user),
  });
}

export async function login(req: Request, res: Response): Promise<void> {
  const { email, password, remember } = req.body as z.infer<typeof loginSchema>;

  const user = await User.findOne({ email }).select('+passwordHash +refreshTokenHash');
  if (!user) {
    res.status(401).json({ message: 'Invalid email or password.' });
    return;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ message: 'Invalid email or password.' });
    return;
  }

  const refreshToken = signRefreshToken(String(user._id), Boolean(remember));
  user.refreshTokenHash = hashToken(refreshToken);
  user.recentActivities = [
    {
      action: 'Client Sign-In',
      detail: 'Authenticated session initiated',
      createdAt: new Date(),
    },
    ...(user.recentActivities || []),
  ].slice(0, 20);
  await user.save();

  const accessToken = signAccessToken({
    id: String(user._id),
    role: user.role,
    email: user.email,
  });

  setRefreshCookie(req, res, refreshToken, Boolean(remember));
  res.json({
    message: 'Signed in successfully.',
    accessToken,
    user: formatUser(user),
  });
}

export async function refresh(req: Request, res: Response): Promise<void> {
  const rawToken = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
  if (!rawToken) {
    res.status(401).json({ message: 'No active session found.' });
    return;
  }

  try {
    const payload = verifyRefreshToken(rawToken);
    const user = await User.findById(payload.sub).select('+refreshTokenHash');
    if (!user || !user.refreshTokenHash) {
      clearRefreshCookie(req, res);
      res.status(401).json({ message: 'Session has been invalidated.' });
      return;
    }

    if (user.refreshTokenHash !== hashToken(rawToken)) {
      user.refreshTokenHash = null;
      await user.save();
      clearRefreshCookie(req, res);
      res.status(401).json({ message: 'Session token mismatch. Please sign in again.' });
      return;
    }

    const nextRefresh = signRefreshToken(String(user._id), Boolean(payload.remember));
    user.refreshTokenHash = hashToken(nextRefresh);
    await user.save();

    const accessToken = signAccessToken({
      id: String(user._id),
      role: user.role,
      email: user.email,
    });

    setRefreshCookie(req, res, nextRefresh, Boolean(payload.remember));
    res.json({
      accessToken,
      user: formatUser(user),
    });
  } catch {
    clearRefreshCookie(req, res);
    res.status(401).json({ message: 'Refresh token expired or invalid.' });
  }
}

export async function logout(req: Request, res: Response): Promise<void> {
  const rawToken = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
  if (rawToken) {
    try {
      const payload = verifyRefreshToken(rawToken);
      await User.findByIdAndUpdate(payload.sub, { $set: { refreshTokenHash: null } });
    } catch {
      // Ignore expired/invalid token on logout and still clear cookie
    }
  }
  clearRefreshCookie(req, res);
  res.json({ message: 'Signed out securely.' });
}

export async function forgotPassword(req: Request, res: Response): Promise<void> {
  const { email } = req.body as z.infer<typeof forgotPasswordSchema>;
  const user = await User.findOne({ email }).select('+resetTokenHash +resetTokenExpires');

  if (!user) {
    res.json({
      message: 'If an account matches that email address, a password reset link has been generated.',
    });
    return;
  }

  const { raw, hashed } = generateResetToken();
  user.resetTokenHash = hashed;
  user.resetTokenExpires = new Date(Date.now() + 15 * 60 * 1000);
  await user.save();

  res.json({
    message: 'Password reset instructions generated. Use the time-limited token within 15 minutes.',
    ...(env.isProd ? {} : { previewResetToken: raw }),
  });
}

export async function resetPassword(req: Request, res: Response): Promise<void> {
  const { token, password } = req.body as z.infer<typeof resetPasswordSchema>;
  const hashed = hashToken(token);

  const user = await User.findOne({
    resetTokenHash: hashed,
    resetTokenExpires: { $gt: new Date() },
  }).select('+passwordHash +refreshTokenHash +resetTokenHash +resetTokenExpires');

  if (!user) {
    res.status(400).json({ message: 'Reset token is invalid or has expired.' });
    return;
  }

  user.passwordHash = await bcrypt.hash(password, 12);
  user.resetTokenHash = null;
  user.resetTokenExpires = null;
  user.refreshTokenHash = null;
  user.recentActivities = [
    {
      action: 'Password Reset',
      detail: 'Account credentials updated via recovery token',
      createdAt: new Date(),
    },
    ...(user.recentActivities || []),
  ].slice(0, 20);

  await user.save();
  clearRefreshCookie(req, res);

  res.json({ message: 'Password has been reset successfully. You may now sign in.' });
}

export async function getAdminSetupStatus(_req: Request, res: Response): Promise<void> {
  const adminCount = await User.countDocuments({ role: 'admin' });
  res.json({
    needsAdminSetup: adminCount === 0,
    requiresSecret: Boolean(env.adminSetupSecret),
  });
}

export async function setupFirstAdmin(req: Request, res: Response): Promise<void> {
  const adminCount = await User.countDocuments({ role: 'admin' });
  if (adminCount > 0) {
    res.status(403).json({ message: 'An administrator account already exists.' });
    return;
  }

  const { name, email, phone, password, setupSecret } = req.body as z.infer<typeof adminSetupSchema>;

  if (env.adminSetupSecret && setupSecret !== env.adminSetupSecret) {
    res.status(403).json({ message: 'Invalid administrator setup passcode.' });
    return;
  }

  const existing = await User.findOne({ email });
  if (existing) {
    res.status(409).json({ message: 'An account with this email already exists.' });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const admin = new User({
    name,
    email,
    phone,
    passwordHash,
    role: 'admin',
    recentActivities: [
      {
        action: 'Admin Claimed',
        detail: 'Initialized primary VANTA R administrator account',
        createdAt: new Date(),
      },
    ],
  });

  const refreshToken = signRefreshToken(String(admin._id), true);
  admin.refreshTokenHash = hashToken(refreshToken);
  await admin.save();

  const accessToken = signAccessToken({
    id: String(admin._id),
    role: admin.role,
    email: admin.email,
  });

  setRefreshCookie(req, res, refreshToken, true);
  res.status(201).json({
    message: 'Primary administrator account created.',
    accessToken,
    user: formatUser(admin),
  });
}
