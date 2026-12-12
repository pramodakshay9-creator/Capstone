import bcrypt from 'bcryptjs';
import type { Response } from 'express';
import { z } from 'zod';
import type { AuthenticatedRequest } from '../middleware/auth.ts';
import { Configuration } from '../models/Configuration.ts';
import { User } from '../models/User.ts';

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  phone: z.string().trim().min(7, 'Phone number is too short').max(30),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z
      .string()
      .min(8, 'New password must be at least 8 characters')
      .max(128)
      .regex(/[A-Za-z]/, 'Password must include at least one letter')
      .regex(/[0-9]/, 'Password must include at least one number'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export async function getMe(req: AuthenticatedRequest, res: Response): Promise<void> {
  const user = await User.findById(req.auth?.userId);
  if (!user) {
    res.status(404).json({ message: 'User not found.' });
    return;
  }

  const configurationsCount = await Configuration.countDocuments({ userId: user._id });

  res.json({
    user: {
      id: String(user._id),
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      recentActivities: (user.recentActivities || []).slice(0, 12),
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      configurationsCount,
    },
  });
}

export async function updateMe(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { name, phone } = req.body as z.infer<typeof updateProfileSchema>;
  const user = await User.findById(req.auth?.userId);
  if (!user) {
    res.status(404).json({ message: 'User not found.' });
    return;
  }

  user.name = name;
  user.phone = phone;
  user.recentActivities = [
    {
      action: 'Profile Updated',
      detail: 'Updated client contact details',
      createdAt: new Date(),
    },
    ...(user.recentActivities || []),
  ].slice(0, 20);

  await user.save();

  res.json({
    message: 'Profile updated successfully.',
    user: {
      id: String(user._id),
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      recentActivities: user.recentActivities.slice(0, 12),
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
  });
}

export async function changePassword(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { currentPassword, newPassword } = req.body as z.infer<typeof changePasswordSchema>;
  const user = await User.findById(req.auth?.userId).select('+passwordHash');
  if (!user) {
    res.status(404).json({ message: 'User not found.' });
    return;
  }

  const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!isMatch) {
    res.status(400).json({ message: 'Current password is incorrect.' });
    return;
  }

  user.passwordHash = await bcrypt.hash(newPassword, 12);
  user.recentActivities = [
    {
      action: 'Password Changed',
      detail: 'Updated account security passphrase',
      createdAt: new Date(),
    },
    ...(user.recentActivities || []),
  ].slice(0, 20);

  await user.save();
  res.json({ message: 'Password updated successfully.' });
}
