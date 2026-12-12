import type { Request, Response } from 'express';
import { z } from 'zod';
import { ContactMessage } from '../models/ContactMessage.ts';

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please provide your name').max(100),
  email: z.string().trim().email('Please provide a valid email address').toLowerCase(),
  phone: z.string().trim().min(7, 'Please provide a contact phone number').max(30),
  subject: z.string().trim().min(3, 'Subject must be at least 3 characters').max(140),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(3000),
});

export async function submitContact(req: Request, res: Response): Promise<void> {
  const data = req.body as z.infer<typeof contactSchema>;
  const enquiry = await ContactMessage.create(data);

  res.status(201).json({
    message: 'Thank you. Your concierge enquiry has been received by the VANTA R Atelier.',
    enquiry: {
      id: String(enquiry._id),
      subject: enquiry.subject,
      createdAt: enquiry.createdAt,
    },
  });
}
