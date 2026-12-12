import type { Response } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import type { AuthenticatedRequest } from '../middleware/auth.ts';
import { Configuration } from '../models/Configuration.ts';
import { ContactMessage } from '../models/ContactMessage.ts';
import { User } from '../models/User.ts';
import { Vehicle } from '../models/Vehicle.ts';

export const roleUpdateSchema = z.object({
  role: z.enum(['user', 'admin']),
});

export const messageStatusSchema = z.object({
  status: z.enum(['new', 'in_progress', 'resolved']),
});

export async function getAdminOverview(_req: AuthenticatedRequest, res: Response): Promise<void> {
  const [usersCount, vehiclesCount, configsCount, newMessagesCount] = await Promise.all([
    User.countDocuments(),
    Vehicle.countDocuments(),
    Configuration.countDocuments(),
    ContactMessage.countDocuments({ status: 'new' }),
  ]);

  res.json({
    stats: {
      usersCount,
      vehiclesCount,
      configsCount,
      newMessagesCount,
    },
  });
}

export async function listAllUsers(_req: AuthenticatedRequest, res: Response): Promise<void> {
  const users = await User.find().sort({ createdAt: -1 });
  res.json({ users });
}

export async function updateUserRole(req: AuthenticatedRequest, res: Response): Promise<void> {
  const id = String(req.params.id || '');
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ message: 'Invalid user ID.' });
    return;
  }

  const { role } = req.body as z.infer<typeof roleUpdateSchema>;
  if (id === req.auth!.userId && role !== 'admin') {
    res.status(400).json({ message: 'You cannot demote your own active administrator account.' });
    return;
  }

  const user = await User.findByIdAndUpdate(
    id,
    { role },
    { new: true, runValidators: true }
  );

  if (!user) {
    res.status(404).json({ message: 'User not found.' });
    return;
  }

  res.json({ message: 'User role updated.', user });
}

export async function listAllConfigurations(_req: AuthenticatedRequest, res: Response): Promise<void> {
  const configurations = await Configuration.find()
    .populate('userId', 'name email phone')
    .populate('vehicleId', 'name slug model basePrice')
    .sort({ createdAt: -1 });

  res.json({ configurations });
}

export async function listAllMessages(_req: AuthenticatedRequest, res: Response): Promise<void> {
  const messages = await ContactMessage.find().sort({ createdAt: -1 });
  res.json({ messages });
}

export async function updateMessageStatus(req: AuthenticatedRequest, res: Response): Promise<void> {
  const id = String(req.params.id || '');
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ message: 'Invalid message ID.' });
    return;
  }

  const { status } = req.body as z.infer<typeof messageStatusSchema>;
  const message = await ContactMessage.findByIdAndUpdate(
    id,
    { status },
    { new: true, runValidators: true }
  );

  if (!message) {
    res.status(404).json({ message: 'Message not found.' });
    return;
  }

  res.json({ message: 'Enquiry status updated.', enquiry: message });
}
