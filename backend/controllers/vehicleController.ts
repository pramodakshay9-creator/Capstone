import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { Vehicle } from '../models/Vehicle.ts';

export const vehicleBodySchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens'),
  model: z.string().trim().min(2).max(80),
  tagline: z.string().trim().min(5).max(240),
  description: z.string().trim().min(10).max(2000),
  basePrice: z.number().min(10000).max(10000000),
  isFeatured: z.boolean().optional().default(true),
  images: z.object({
    heroSide: z.string().trim().min(1),
    heroTop: z.string().trim().min(1),
    wheelSheet: z.string().trim().min(1),
    gallery: z.array(z.string().trim()).optional().default([]),
  }),
  specifications: z.object({
    horsepower: z.string().trim().min(1),
    torque: z.string().trim().min(1),
    zeroToSixty: z.string().trim().min(1),
    topSpeed: z.string().trim().min(1),
    range: z.string().trim().min(1),
    drivetrain: z.string().trim().min(1),
    weight: z.string().trim().min(1),
    architecture: z.string().trim().min(1),
  }),
  powerOptions: z
    .array(
      z.object({
        name: z.string().trim().min(1),
        output: z.string().trim().min(1),
        zeroToSixty: z.string().trim().min(1),
        range: z.string().trim().min(1),
        description: z.string().trim().min(1),
        priceDelta: z.number().min(0),
      })
    )
    .optional(),
  aeroOptions: z
    .array(
      z.object({
        name: z.string().trim().min(1),
        effect: z.string().trim().min(1),
        description: z.string().trim().min(1),
        priceDelta: z.number().min(0),
      })
    )
    .optional(),
  availableColours: z
    .array(
      z.object({
        name: z.string().trim().min(1),
        finishType: z.string().trim().optional().default('Metallic'),
        dot: z.string().trim().min(1),
        tone: z.string().trim().min(1),
        side: z.string().trim().min(1),
        top: z.string().trim().min(1),
        priceDelta: z.number().min(0),
      })
    )
    .min(1),
  availableWheels: z
    .array(
      z.object({
        name: z.string().trim().min(1),
        subtitle: z.string().trim().optional().default('Forged Aluminium'),
        size: z.string().trim().optional().default('21" Front / 22" Rear'),
        hubIndex: z.number().int().min(0).max(2),
        priceDelta: z.number().min(0),
      })
    )
    .min(1),
  interiorOptions: z
    .array(
      z.object({
        name: z.string().trim().min(1),
        trim: z.string().trim().min(1),
        assetId: z.string().trim().min(1),
        priceDelta: z.number().min(0),
      })
    )
    .min(1),
  interiorColours: z
    .array(
      z.object({
        name: z.string().trim().min(1),
        swatch: z.string().trim().min(1),
        stitch: z.string().trim().min(1),
        priceDelta: z.number().min(0),
      })
    )
    .optional(),
  packages: z
    .array(
      z.object({
        id: z.string().trim().min(1),
        name: z.string().trim().min(1),
        category: z.string().trim().optional().default('Performance'),
        summary: z.string().trim().min(1),
        priceDelta: z.number().min(0),
      })
    )
    .optional(),
});

export async function listVehicles(_req: Request, res: Response): Promise<void> {
  const vehicles = await Vehicle.find().sort({ basePrice: 1 });
  res.json({ vehicles });
}

export async function getVehicle(req: Request, res: Response): Promise<void> {
  const idOrSlug = String(req.params.id || '');
  const query = mongoose.isValidObjectId(idOrSlug) ? { _id: idOrSlug } : { slug: idOrSlug.toLowerCase() };
  const vehicle = await Vehicle.findOne(query);
  if (!vehicle) {
    res.status(404).json({ message: 'Vehicle model not found.' });
    return;
  }
  res.json({ vehicle });
}

export async function createVehicle(req: Request, res: Response): Promise<void> {
  const payload = req.body as z.infer<typeof vehicleBodySchema>;
  const existing = await Vehicle.findOne({ slug: payload.slug });
  if (existing) {
    res.status(409).json({ message: 'A vehicle with this slug already exists.' });
    return;
  }
  const vehicle = await Vehicle.create(payload);
  res.status(201).json({ message: 'Vehicle model created.', vehicle });
}

export async function updateVehicle(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id || '');
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ message: 'Invalid vehicle ID.' });
    return;
  }

  const updated = await Vehicle.findByIdAndUpdate(id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!updated) {
    res.status(404).json({ message: 'Vehicle not found.' });
    return;
  }

  res.json({ message: 'Vehicle updated.', vehicle: updated });
}

export async function deleteVehicle(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id || '');
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ message: 'Invalid vehicle ID.' });
    return;
  }
  const deleted = await Vehicle.findByIdAndDelete(id);
  if (!deleted) {
    res.status(404).json({ message: 'Vehicle not found.' });
    return;
  }
  res.json({ message: 'Vehicle removed from catalog.' });
}
