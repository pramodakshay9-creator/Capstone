import mongoose, { Schema } from 'mongoose';
import type { Document } from 'mongoose';

export interface PaintOption {
  name: string;
  finishType: string;
  dot: string;
  tone: string;
  side: string;
  top: string;
  priceDelta: number;
}

export interface WheelOption {
  name: string;
  subtitle: string;
  size: string;
  hubIndex: number;
  priceDelta: number;
}

export interface InteriorOption {
  name: string;
  trim: string;
  assetId: string;
  priceDelta: number;
}

export interface InteriorColourOption {
  name: string;
  swatch: string;
  stitch: string;
  priceDelta: number;
}

export interface PowerOption {
  name: string;
  output: string;
  zeroToSixty: string;
  range: string;
  description: string;
  priceDelta: number;
}

export interface AeroOption {
  name: string;
  effect: string;
  description: string;
  priceDelta: number;
}

export interface PackageOption {
  id: string;
  name: string;
  category: string;
  summary: string;
  priceDelta: number;
}

export interface IVehicle extends Omit<Document, 'model'> {
  name: string;
  slug: string;
  model: string;
  tagline: string;
  description: string;
  basePrice: number;
  isFeatured: boolean;
  images: {
    heroSide: string;
    heroTop: string;
    wheelSheet: string;
    gallery: string[];
  };
  specifications: {
    horsepower: string;
    torque: string;
    zeroToSixty: string;
    topSpeed: string;
    range: string;
    drivetrain: string;
    weight: string;
    architecture: string;
  };
  powerOptions: PowerOption[];
  aeroOptions: AeroOption[];
  availableColours: PaintOption[];
  availableWheels: WheelOption[];
  interiorOptions: InteriorOption[];
  interiorColours: InteriorColourOption[];
  packages: PackageOption[];
  createdAt: Date;
  updatedAt: Date;
}

const paintSchema = new Schema<PaintOption>(
  {
    name: { type: String, required: true },
    finishType: { type: String, default: 'Metallic' },
    dot: { type: String, required: true },
    tone: { type: String, required: true },
    side: { type: String, required: true },
    top: { type: String, required: true },
    priceDelta: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const wheelSchema = new Schema<WheelOption>(
  {
    name: { type: String, required: true },
    subtitle: { type: String, default: 'Forged Aluminium' },
    size: { type: String, default: '21" Front / 22" Rear' },
    hubIndex: { type: Number, required: true, min: 0, max: 2 },
    priceDelta: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const interiorSchema = new Schema<InteriorOption>(
  {
    name: { type: String, required: true },
    trim: { type: String, required: true },
    assetId: { type: String, required: true },
    priceDelta: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const interiorColourSchema = new Schema<InteriorColourOption>(
  {
    name: { type: String, required: true },
    swatch: { type: String, required: true },
    stitch: { type: String, required: true },
    priceDelta: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const powerSchema = new Schema<PowerOption>(
  {
    name: { type: String, required: true },
    output: { type: String, required: true },
    zeroToSixty: { type: String, required: true },
    range: { type: String, required: true },
    description: { type: String, required: true },
    priceDelta: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const aeroSchema = new Schema<AeroOption>(
  {
    name: { type: String, required: true },
    effect: { type: String, required: true },
    description: { type: String, required: true },
    priceDelta: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const packageSchema = new Schema<PackageOption>(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    category: { type: String, default: 'Performance' },
    summary: { type: String, required: true },
    priceDelta: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const vehicleSchema = new Schema<IVehicle>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    model: { type: String, required: true, trim: true },
    tagline: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    basePrice: { type: Number, required: true, min: 0 },
    isFeatured: { type: Boolean, default: false },
    images: {
      heroSide: { type: String, required: true },
      heroTop: { type: String, required: true },
      wheelSheet: { type: String, required: true },
      gallery: { type: [String], default: [] },
    },
    specifications: {
      horsepower: { type: String, required: true },
      torque: { type: String, required: true },
      zeroToSixty: { type: String, required: true },
      topSpeed: { type: String, required: true },
      range: { type: String, required: true },
      drivetrain: { type: String, required: true },
      weight: { type: String, required: true },
      architecture: { type: String, required: true },
    },
    powerOptions: { type: [powerSchema], default: [] },
    aeroOptions: { type: [aeroSchema], default: [] },
    availableColours: { type: [paintSchema], required: true },
    availableWheels: { type: [wheelSchema], required: true },
    interiorOptions: { type: [interiorSchema], required: true },
    interiorColours: { type: [interiorColourSchema], default: [] },
    packages: { type: [packageSchema], default: [] },
  },
  { timestamps: true }
);

vehicleSchema.index({ isFeatured: 1 });

export const Vehicle = mongoose.model<IVehicle>('Vehicle', vehicleSchema);
