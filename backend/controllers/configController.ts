import type { Response } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import type { AuthenticatedRequest } from '../middleware/auth.ts';
import { Configuration } from '../models/Configuration.ts';
import { User } from '../models/User.ts';
import { Vehicle } from '../models/Vehicle.ts';
import type { IVehicle } from '../models/Vehicle.ts';

export const saveConfigSchema = z.object({
  vehicleId: z.string().min(1),
  title: z.string().trim().min(2).max(100).optional(),
  colourName: z.string().trim().min(1),
  wheelName: z.string().trim().min(1),
  interiorName: z.string().trim().min(1),
  interiorColourName: z.string().trim().optional(),
  powerName: z.string().trim().optional(),
  aeroName: z.string().trim().optional(),
  packageIds: z.array(z.string().trim()).optional().default([]),
});

function resolveAuthoritativeBuild(
  vehicle: IVehicle,
  input: z.infer<typeof saveConfigSchema>
) {
  const colour =
    vehicle.availableColours.find((c) => c.name === input.colourName) ||
    vehicle.availableColours[0];
  const wheel =
    vehicle.availableWheels.find((w) => w.name === input.wheelName) ||
    vehicle.availableWheels[0];
  const interior =
    vehicle.interiorOptions.find((m) => m.name === input.interiorName) ||
    vehicle.interiorOptions[0];
  const interiorColour =
    vehicle.interiorColours.find((ic) => ic.name === input.interiorColourName) ||
    vehicle.interiorColours[0] || {
      name: 'Obsidian Stitch',
      swatch: '#181515',
      stitch: '#3a3434',
      priceDelta: 0,
    };
  const power =
    vehicle.powerOptions.find((p) => p.name === input.powerName) ||
    vehicle.powerOptions[0] || {
      name: 'Standard Calibration',
      output: vehicle.specifications.horsepower,
      range: vehicle.specifications.range,
      priceDelta: 0,
    };
  const aero =
    vehicle.aeroOptions.find((a) => a.name === input.aeroName) ||
    vehicle.aeroOptions[0] || {
      name: 'Track Handling Package',
      effect: '+15 hp / −20 kg',
      priceDelta: 0,
    };

  const pkgIds = new Set(input.packageIds || []);
  const selectedPackages = vehicle.packages
    .filter((pkg) => pkgIds.has(pkg.id))
    .map((pkg) => ({
      id: pkg.id,
      name: pkg.name,
      summary: pkg.summary,
      priceDelta: pkg.priceDelta,
    }));

  const totalPrice =
    vehicle.basePrice +
    (power.priceDelta || 0) +
    (aero.priceDelta || 0) +
    (colour.priceDelta || 0) +
    (wheel.priceDelta || 0) +
    (interior.priceDelta || 0) +
    (interiorColour.priceDelta || 0) +
    selectedPackages.reduce((sum, p) => sum + (p.priceDelta || 0), 0);

  return {
    selectedPower: {
      name: power.name,
      output: power.output,
      range: power.range,
      priceDelta: power.priceDelta || 0,
    },
    selectedAero: {
      name: aero.name,
      effect: aero.effect,
      priceDelta: aero.priceDelta || 0,
    },
    selectedColour: {
      name: colour.name,
      finishType: colour.finishType || 'Metallic',
      dot: colour.dot,
      tone: colour.tone,
      side: colour.side,
      top: colour.top,
      priceDelta: colour.priceDelta || 0,
    },
    selectedWheel: {
      name: wheel.name,
      subtitle: wheel.subtitle || 'Forged Aluminium',
      hubIndex: wheel.hubIndex,
      priceDelta: wheel.priceDelta || 0,
    },
    selectedInterior: {
      name: interior.name,
      trim: interior.trim,
      assetId: interior.assetId,
      priceDelta: interior.priceDelta || 0,
    },
    selectedInteriorColour: {
      name: interiorColour.name,
      swatch: interiorColour.swatch,
      stitch: interiorColour.stitch,
      priceDelta: interiorColour.priceDelta || 0,
    },
    selectedPackages,
    totalPrice,
  };
}

export async function createConfiguration(
  req: AuthenticatedRequest,
  res: Response
): Promise<void> {
  const input = req.body as z.infer<typeof saveConfigSchema>;
  const vehicle = mongoose.isValidObjectId(input.vehicleId)
    ? await Vehicle.findById(input.vehicleId)
    : await Vehicle.findOne({ slug: input.vehicleId });

  if (!vehicle) {
    res.status(404).json({ message: 'Selected vehicle model not found.' });
    return;
  }

  const resolved = resolveAuthoritativeBuild(vehicle, input);
  const title =
    input.title || `${vehicle.name} · ${resolved.selectedColour.name}`;

  const config = await Configuration.create({
    userId: req.auth!.userId,
    vehicleId: vehicle._id,
    title,
    ...resolved,
  });

  await User.findByIdAndUpdate(req.auth!.userId, {
    $push: {
      recentActivities: {
        $each: [
          {
            action: 'Saved Configuration',
            detail: `${title} ($${resolved.totalPrice.toLocaleString('en-US')})`,
            createdAt: new Date(),
          },
        ],
        $position: 0,
        $slice: 20,
      },
    },
  });

  const populated = await config.populate('vehicleId', 'name slug model basePrice images specifications');
  res.status(201).json({
    message: 'Configuration saved to your garage.',
    configuration: populated,
  });
}

export async function listUserConfigurations(
  req: AuthenticatedRequest,
  res: Response
): Promise<void> {
  const configurations = await Configuration.find({ userId: req.auth!.userId })
    .populate('vehicleId', 'name slug model basePrice images specifications')
    .sort({ updatedAt: -1 });

  res.json({ configurations });
}

export async function getConfiguration(
  req: AuthenticatedRequest,
  res: Response
): Promise<void> {
  const id = String(req.params.id || '');
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ message: 'Invalid configuration ID.' });
    return;
  }

  const config = await Configuration.findById(id).populate(
    'vehicleId',
    'name slug model basePrice images specifications availableColours availableWheels interiorOptions interiorColours powerOptions aeroOptions packages'
  );

  if (!config) {
    res.status(404).json({ message: 'Configuration not found.' });
    return;
  }

  if (String(config.userId) !== req.auth!.userId && req.auth!.role !== 'admin') {
    res.status(403).json({ message: 'You do not have permission to access this build.' });
    return;
  }

  res.json({ configuration: config });
}

export async function updateConfiguration(
  req: AuthenticatedRequest,
  res: Response
): Promise<void> {
  const id = String(req.params.id || '');
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ message: 'Invalid configuration ID.' });
    return;
  }

  const existing = await Configuration.findById(id);
  if (!existing) {
    res.status(404).json({ message: 'Configuration not found.' });
    return;
  }

  if (String(existing.userId) !== req.auth!.userId && req.auth!.role !== 'admin') {
    res.status(403).json({ message: 'You do not have permission to edit this build.' });
    return;
  }

  const input = req.body as z.infer<typeof saveConfigSchema>;
  const vehicle = mongoose.isValidObjectId(input.vehicleId)
    ? await Vehicle.findById(input.vehicleId)
    : await Vehicle.findOne({ slug: input.vehicleId });

  if (!vehicle) {
    res.status(404).json({ message: 'Selected vehicle model not found.' });
    return;
  }

  const resolved = resolveAuthoritativeBuild(vehicle, input);
  existing.vehicleId = vehicle._id as mongoose.Types.ObjectId;
  existing.title = input.title || `${vehicle.name} · ${resolved.selectedColour.name}`;
  existing.selectedPower = resolved.selectedPower;
  existing.selectedAero = resolved.selectedAero;
  existing.selectedColour = resolved.selectedColour;
  existing.selectedWheel = resolved.selectedWheel;
  existing.selectedInterior = resolved.selectedInterior;
  existing.selectedInteriorColour = resolved.selectedInteriorColour;
  existing.selectedPackages = resolved.selectedPackages;
  existing.totalPrice = resolved.totalPrice;

  await existing.save();

  await User.findByIdAndUpdate(req.auth!.userId, {
    $push: {
      recentActivities: {
        $each: [
          {
            action: 'Updated Configuration',
            detail: `${existing.title} ($${resolved.totalPrice.toLocaleString('en-US')})`,
            createdAt: new Date(),
          },
        ],
        $position: 0,
        $slice: 20,
      },
    },
  });

  const populated = await existing.populate('vehicleId', 'name slug model basePrice images specifications');
  res.json({
    message: 'Configuration updated.',
    configuration: populated,
  });
}

export async function deleteConfiguration(
  req: AuthenticatedRequest,
  res: Response
): Promise<void> {
  const id = String(req.params.id || '');
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ message: 'Invalid configuration ID.' });
    return;
  }

  const existing = await Configuration.findById(id);
  if (!existing) {
    res.status(404).json({ message: 'Configuration not found.' });
    return;
  }

  if (String(existing.userId) !== req.auth!.userId && req.auth!.role !== 'admin') {
    res.status(403).json({ message: 'You do not have permission to delete this build.' });
    return;
  }

  await existing.deleteOne();

  await User.findByIdAndUpdate(req.auth!.userId, {
    $push: {
      recentActivities: {
        $each: [
          {
            action: 'Deleted Configuration',
            detail: `Removed ${existing.title}`,
            createdAt: new Date(),
          },
        ],
        $position: 0,
        $slice: 20,
      },
    },
  });

  res.json({ message: 'Configuration deleted.' });
}
